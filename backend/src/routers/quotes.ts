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
const access = z.strictObject({
  action: z.literal("access"),
  reference: z
    .string()
    .trim()
    .max(36)
    .transform((v) => v.replaceAll("-", "").toLowerCase())
    .pipe(z.string().regex(/^[a-f0-9]{12}$/)),
});
const request = z.discriminatedUnion("action", [
  z.strictObject({
    action: z.literal("change"),
    token,
    date: z.iso.date(),
    time: z.iso.time({ precision: -1 }),
    guests: z.number().int().min(1).max(100000),
    ushers: z.number().int().min(1).max(10000),
  }),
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
    const lookup = access.safeParse(req.body);
    if (lookup.success) {
      await db.transaction(async (tx) => {
        const matches = await tx.execute<{ reference: string }>(
          sql`SELECT reference FROM bookings WHERE left(replace(reference::text,'-',''),12)=${lookup.data.reference} AND starts_at>now() AND status IN ('requested','quoted','held','confirmed') AND quote_token IS NOT NULL FOR UPDATE`,
        );
        if (matches.rows.length === 1) {
          const ref = matches.rows[0]!.reference;
          await tx.execute(
            sql`INSERT INTO outbox(reference,action) SELECT ${ref}::uuid,${"access:" + crypto.randomUUID()} WHERE NOT EXISTS (SELECT 1 FROM outbox WHERE reference=${ref} AND action LIKE 'access:%' AND next_attempt>now()-interval '4 minutes')`,
          );
        }
      });
      res.status(202).json({ ok: true });
      return;
    }
    const input = request.safeParse(req.body);
    if (!input.success) throw new ApiError(422, "invalid_request");
    const op = input.data;
    const {
      rows: [quote],
    } = await db.execute<{ reference: string; kobo: string; status: string }>(
      sql`SELECT b.reference,b.status,b.change_request AS change,b.quote_kobo::text AS kobo,b.quote_note AS note,b.starts_at AS start,b.ends_at AS "end",b.hold_until AS deadline,b.client_reply AS reply,b.counter_kobo::text AS counter,b.client_note AS "clientNote",(s.payload-'email'-'phone')||jsonb_build_object('guests',coalesce(b.current_guests,(s.payload->>'guests')::int),'ushers',b.ushers) AS event FROM bookings b JOIN submissions s USING(reference) WHERE quote_token=${op.token} AND starts_at>clock_timestamp()`,
    );
    if (!quote) throw new ApiError(404, "link_expired");
    if (op.action === "view") {
      res.json({ ...quote, reference: displayReference(quote.reference) });
      return;
    }
    if (op.action === "change") {
      const { date, time, guests, ushers } = op;
      const start = new Date(date + "T" + time + ":00+01:00");
      if (start.getTime() <= Date.now() || ushers > config.CAPACITY)
        throw new ApiError(422, "invalid_change");
      const detail = JSON.stringify({ date, time, guests, ushers });
      await db.transaction(async (tx) => {
        const saved = await tx.execute(
          sql`UPDATE bookings b SET change_request=${detail}::jsonb,revision=revision+1 FROM submissions s WHERE s.reference=b.reference AND b.quote_token=${op.token} AND change_request IS NULL AND b.status IN ('requested','quoted','held','confirmed') AND starts_at>now() AND (b.status!='held' OR hold_until>now()) AND (starts_at<>${start.toISOString()}::timestamptz OR b.ushers<>${ushers} OR coalesce(current_guests,(s.payload->>'guests')::int,0)<>${guests})`,
        );
        if (!saved.rowCount) throw new ApiError(409, "booking_changed");
        await tx.execute(
          sql`INSERT INTO history(reference,action,actor,detail) VALUES(${quote.reference},'change requested','client',${detail}::jsonb)`,
        );
        if (config.OWNER_EMAIL || config.GMAIL_USER)
          await tx.execute(
            sql`INSERT INTO outbox(reference,action) VALUES(${quote.reference},${"owner-change:" + crypto.randomUUID()})`,
          );
      });
      res.json({ ok: true });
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
          sql`UPDATE bookings SET client_reply=${reply},replied_at=now(),counter_kobo=${counter ? op.kobo : null},client_note=${counter ? op.note : null},status=${counter ? "requested" : "declined"},reason=${counter ? null : "Declined by client"},revision=revision+1 WHERE quote_token=${op.token} AND status='quoted' AND (NOT ${counter}::boolean OR counter_kobo IS NULL) AND change_request IS NULL AND starts_at>clock_timestamp()`,
        );
        if (!saved.rowCount) throw new ApiError(409, "quote_closed");
        await tx.execute(
          sql`UPDATE outbox SET superseded_at=now() WHERE reference=${quote.reference} AND delivered_at IS NULL AND (action='quoted' OR action LIKE 'quoted:%')`,
        );
        await tx.execute(
          sql`INSERT INTO history(reference,action,actor,detail) VALUES(${quote.reference},${reply},'client',${JSON.stringify({ original: quote.kobo, counter: counter ? op.kobo : null, note: counter ? op.note : null })}::jsonb)`,
        );
        if (counter && (config.OWNER_EMAIL || config.GMAIL_USER))
          await tx.execute(
            sql`INSERT INTO outbox(reference,action,snapshot) VALUES(${quote.reference},${"owner-counter:" + crypto.randomUUID()},${JSON.stringify({ amount: op.kobo })}::jsonb)`,
          );
      });
    }
    res.json({ ok: true });
  });
  return router;
}
