import { Router } from "express";
import { z } from "zod";
import { sql } from "drizzle-orm";
import type { DB } from "../database/connection.js";
import type { Settings } from "../config/env.js";
import { placeHold } from "../services/scheduling.js";
import { ApiError } from "../utils/api-error.js";
import { displayReference } from "../utils/reference.js";
const token = z.uuid();
const amount = z.number().int().positive().max(999999999999);
const request = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("view"), token }),
  z.strictObject({ action: z.literal("accept"), token, kobo: amount }),
  z.strictObject({ action: z.literal("decline"), token }),
  z.strictObject({
    action: z.literal("counter"),
    token,
    kobo: amount,
    note: z
      .string()
      .trim()
      .max(500)
      .regex(/^[^\0]*$/),
  }),
]);
export function quotes(db: DB, config: Settings) {
  const router = Router();
  router.post("/quotes", async (req, res) => {
    const input = request.safeParse(req.body);
    if (!input.success) throw new ApiError(422, "invalid_request");
    const op = input.data;
    const {
      rows: [quote],
    } = await db.execute<{ reference: string; kobo: string; status: string }>(
      sql`SELECT b.reference,b.status,b.quote_kobo::text AS kobo,b.quote_note AS note,b.starts_at AS start,b.ends_at AS "end",b.hold_until AS deadline,b.client_reply AS reply,b.counter_kobo::text AS counter,b.client_note AS "clientNote",s.payload-'email'-'phone' AS event FROM bookings b JOIN submissions s USING(reference) WHERE quote_token=${op.token} AND starts_at>clock_timestamp()`,
    );
    if (!quote) throw new ApiError(404, "link_expired");
    if (op.action === "view") {
      res.json({ ...quote, reference: displayReference(quote.reference) });
      return;
    }
    if (op.action === "accept") {
      await placeHold(db, config, quote.reference, {
        token: op.token,
        actor: "client",
        kobo: op.kobo,
      });
    } else {
      const counter = op.action === "counter";
      if (counter && op.kobo >= Number(quote.kobo))
        throw new ApiError(422, "lower_offer_required");
      const reply = counter ? "countered" : "declined";
      await db.transaction(async (tx) => {
        const saved = await tx.execute(
          sql`UPDATE bookings SET client_reply=${reply},replied_at=now(),counter_kobo=${counter ? op.kobo : null},client_note=${counter ? op.note : null},status=${counter ? "requested" : "declined"},reason=${counter ? null : "Declined by client"},revision=revision+1 WHERE quote_token=${op.token} AND status='quoted' AND starts_at>clock_timestamp()`,
        );
        if (!saved.rowCount) throw new ApiError(409, "quote_closed");
        await tx.execute(
          sql`UPDATE outbox SET superseded_at=now() WHERE reference=${quote.reference} AND delivered_at IS NULL AND (action='quoted' OR action LIKE 'quoted:%')`,
        );
        await tx.execute(
          sql`INSERT INTO history(reference,action,actor,detail) VALUES(${quote.reference},${reply},'client',${JSON.stringify({ original: quote.kobo, counter: counter ? op.kobo : null, note: counter ? op.note : null })}::jsonb)`,
        );
      });
    }
    res.json({ ok: true });
  });
  return router;
}
