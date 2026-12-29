import express, { Router, type RequestHandler } from "express";
import { sql } from "drizzle-orm";
import { z } from "zod";
import type { DB } from "../database/connection.js";
import { requirePermission } from "../middleware/staff.js";
import { ApiError } from "../utils/api-error.js";

const chunk = 3 * 1024 * 1024;
function identify(data: Buffer) {
  if (data.length < 12) return;
  if (data.subarray(0, 3).toString("hex") === "ffd8ff") return "image/jpeg";
  if (data.subarray(0, 8).toString("hex") === "89504e470d0a1a0a")
    return "image/png";
  if (
    data.toString("ascii", 0, 4) === "RIFF" &&
    data.toString("ascii", 8, 12) === "WEBP"
  )
    return "image/webp";
  if (
    data.toString("ascii", 4, 8) === "ftyp" &&
    ["isom", "mp41", "mp42", "iso2", "avc1", "M4V "].includes(
      data.toString("ascii", 8, 12),
    )
  )
    return "video/mp4";
  if (
    data.subarray(0, 4).toString("hex") === "1a45dfa3" &&
    data.subarray(4, 512).includes("webm")
  )
    return "video/webm";
}
export function uploads(db: DB) {
  const router = Router();
  const guard = requirePermission("portfolio");
  router.get("/media/:id", guard, readMedia(db, true));
  router.put(
    "/media/:id",
    guard,
    express.raw({
      type: "application/octet-stream",
      limit: chunk,
      inflate: false,
    }),
    async (req, res) => {
      const id = z.uuid().safeParse(req.params.id);
      const data = req.body;
      const total = Number(req.get("x-file-size")),
        offset = Number(req.get("x-offset"));
      if (
        !id.success ||
        !Buffer.isBuffer(data) ||
        !data.length ||
        !Number.isSafeInteger(offset) ||
        offset < 0 ||
        !Number.isSafeInteger(total) ||
        total > 8 * chunk ||
        offset + data.length > total
      )
        throw new ApiError(422, "invalid_upload");
      const actor = res.locals.staff.subject;
      if (!offset) {
        const mime = identify(data);
        if (!mime || (mime.startsWith("image/") && total > chunk))
          throw new ApiError(422, "invalid_format");
        await db.execute(
          sql`DELETE FROM portfolio_media WHERE plan_id IS NULL AND created_at<now()-interval '24 hours'`,
        );
        const saved = await db.execute(
          sql`INSERT INTO portfolio_media(id,uploader,mime,total,bytes) VALUES(${id.data},${actor},${mime},${total},${data}) ON CONFLICT DO NOTHING`,
        );
        if (!saved.rowCount) throw new ApiError(409, "upload_conflict");
        res.json({ mime });
        return;
      }
      const saved = await db.execute(
        sql`UPDATE portfolio_media SET bytes=bytes||${data}::bytea WHERE id=${id.data} AND uploader=${actor} AND plan_id IS NULL AND total=${total} AND octet_length(bytes)=${offset} RETURNING mime`,
      );
      if (!saved.rowCount) throw new ApiError(409, "upload_conflict");
      res.json(saved.rows[0]);
    },
  );
  return router;
}
export function readMedia(db: DB, staff = false): RequestHandler {
  return async (req, res) => {
    const id = z.uuid().safeParse(req.params.id);
    if (!id.success) throw new ApiError(404, "not_found");
    const access = staff
      ? sql`(m.plan_id IS NOT NULL OR m.uploader=${res.locals.staff.subject})`
      : sql`EXISTS(SELECT 1 FROM portfolio p WHERE p.id=m.plan_id AND p.published)`;
    const {
      rows: [file],
    } = await db.execute<{ total: number; mime: string }>(
      sql`SELECT total,mime FROM portfolio_media m WHERE id=${id.data} AND octet_length(bytes)=total AND ${access}`,
    );
    if (!file) throw new ApiError(404, "not_found");
    const ranges = req.range(file.total);
    if (ranges === -1 || ranges === -2 || (ranges && ranges.type !== "bytes")) {
      res
        .status(416)
        .set("Content-Range", "bytes */" + file.total)
        .end();
      return;
    }
    const start = ranges?.[0]?.start ?? 0;
    const end = ranges
      ? Math.min(ranges[0]!.end, start + chunk - 1)
      : file.total - 1;
    const {
      rows: [part],
    } = await db.execute<{ data: Buffer }>(
      sql`SELECT substring(bytes from ${start + 1}::int for ${end - start + 1}::int) AS data FROM portfolio_media m WHERE id=${id.data} AND ${access}`,
    );
    if (!part) throw new ApiError(404, "not_found");
    if (ranges)
      res
        .status(206)
        .set("Content-Range", "bytes " + start + "-" + end + "/" + file.total);
    res
      .set({
        "Content-Type": file.mime,
        "Accept-Ranges": "bytes",
        "X-Content-Type-Options": "nosniff",
      })
      .send(part.data);
  };
}
