import { uploads, readMedia } from "./media.js";
import { recentActivity } from "../services/audit.js";
import { Router, json } from "express";
import { sql } from "drizzle-orm";
import type { DB } from "../database/connection.js";
import { requirePermission } from "../middleware/staff.js";
import { article, deletion, review } from "../validations/management.js";
import { ApiError } from "../utils/api-error.js";
export function publicPortfolio(db: DB) {
  const router = Router();
  router.get("/media/:id", readMedia(db));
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
  router.use(uploads(db));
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
    json({ limit: "1mb", inflate: false }),
    async (req, res) => {
      const remove = deletion.safeParse(req.body);
      if (remove.success) {
        const { id, version } = remove.data;
        await db.transaction(async (tx) => {
          const deleted = await tx.execute(
            sql`DELETE FROM portfolio WHERE id=${id} AND version=${version}`,
          );
          if (!deleted.rowCount) throw new ApiError(409, "stale");
          await tx.execute(
            sql`INSERT INTO editorial_history(entry,actor,action) VALUES(${id},${res.locals.staff.subject},'deleted')`,
          );
        });
        res.json({ ok: true });
        return;
      }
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
        const media = entry.media ?? [];
        const ids = media.map((m) => m.id);
        if (new Set(ids).size !== ids.length)
          throw new ApiError(422, "duplicate_media");
        if (media.length) {
          const linked =
            await tx.execute(sql`UPDATE portfolio_media AS m SET plan_id=${entry.id}
FROM jsonb_to_recordset(${JSON.stringify(media)}::jsonb) AS upload(id uuid,mime text)
WHERE m.id=upload.id AND m.mime=upload.mime AND octet_length(m.bytes)=m.total
AND (m.plan_id=${entry.id} OR (m.plan_id IS NULL AND m.uploader=${res.locals.staff.subject}))`);
          if (linked.rowCount !== media.length)
            throw new ApiError(422, "missing_media");
        }
        await tx.execute(
          sql`DELETE FROM portfolio_media WHERE plan_id=${entry.id} AND NOT (id=ANY(${"{" + ids.join(",") + "}"}::uuid[]))`,
        );
        await tx.execute(
          sql`INSERT INTO editorial_history(entry,actor,action) VALUES(${entry.id},${res.locals.staff.subject},${published ? "published" : "draft"})`,
        );
      });
      res.json({ ok: true });
    },
  );
  return router;
}
