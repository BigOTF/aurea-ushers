import { recentActivity } from "../services/audit.js";
import { Router } from "express";
import { sql } from "drizzle-orm";
import type { DB } from "../database/connection.js";
import { requirePermission } from "../middleware/staff.js";
import { article, review } from "../validations/management.js";
import { ApiError } from "../utils/api-error.js";
export function publicPortfolio(db: DB) {
  const router = Router();
  router.get("/portfolio", async (_, res) => {
    const result = await db.execute(
      sql`SELECT content FROM portfolio WHERE published ORDER BY position`,
    );
    res.json(result.rows.map((r) => r.content));
  });
  return router;
}
export function management(db: DB) {
  const router = Router();
  router.get("/activity", requirePermission("access"), async (_, res) => {
    res.json(await recentActivity(db));
  });
  router.get(
    "/recruitment",
    requirePermission("recruitment"),
    async (_, res) => {
      res.json(
        (
          await db.execute(
            sql`SELECT reference,payload,decision,created_at AS created FROM submissions WHERE kind='applications' ORDER BY created_at DESC`,
          )
        ).rows,
      );
    },
  );
  router.post(
    "/recruitment",
    requirePermission("recruitment"),
    async (req, res) => {
      const input = review.safeParse(req.body);
      if (!input.success) throw new ApiError(422, "invalid_decision");
      const { reference, from, to } = input.data;
      await db.transaction(async (tx) => {
        const saved = await tx.execute(
          sql`UPDATE submissions SET decision=${to},reviewed_at=now() WHERE kind='applications' AND reference=${reference} AND decision=${from}`,
        );
        if (!saved.rowCount) throw new ApiError(409, "stale");
        await tx.execute(
          sql`INSERT INTO history(reference,action,actor,detail) VALUES(${reference},'decision',${res.locals.staff.subject},${JSON.stringify({ from, to })}::jsonb)`,
        );
      });
      res.json({ ok: true });
    },
  );
  router.get("/portfolio", requirePermission("portfolio"), async (_, res) => {
    res.json(
      (
        await db.execute(
          sql`SELECT content,published,version FROM portfolio ORDER BY position`,
        )
      ).rows,
    );
  });
  router.post(
    "/portfolio",
    requirePermission("portfolio"),
    async (req, res) => {
      const input = article.safeParse(req.body);
      if (!input.success) throw new ApiError(422, "invalid_article");
      const { version, published, ...entry } = input.data;
      await db.transaction(async (tx) => {
        const body = JSON.stringify(entry);
        const result = await tx.execute(
          version === 0
            ? sql`INSERT INTO portfolio(id,content,published) VALUES(${entry.id},${body}::jsonb,${published}) ON CONFLICT DO NOTHING`
            : sql`UPDATE portfolio SET content=${body}::jsonb,published=${published},version=version+1 WHERE id=${entry.id} AND version=${version}`,
        );
        if (!result.rowCount) throw new ApiError(409, "stale");
        await tx.execute(
          sql`INSERT INTO editorial_history(entry,actor,action) VALUES(${entry.id},${res.locals.staff.subject},${published ? "published" : "draft"})`,
        );
      });
      res.json({ ok: true });
    },
  );
  return router;
}
