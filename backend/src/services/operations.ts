import { changeBooking } from "./changes.js";
import { sql } from "drizzle-orm";
import type { DB } from "../database/connection.js";
import type { Settings } from "../config/env.js";
import { ApiError } from "../utils/api-error.js";
import type { Operation } from "../validations/operations.js";
import { placeHold, record } from "./scheduling.js";

export async function overview(db: DB, config: Settings) {
  const rows = await db.execute(sql`
 SELECT s.reference,s.kind,s.created_at AS created,CASE WHEN b.reference IS NULL THEN s.payload ELSE s.payload || jsonb_build_object('guests',coalesce(b.current_guests,(s.payload->>'guests')::int),'ushers',b.ushers,'date',to_char(b.starts_at AT TIME ZONE 'Africa/Lagos','YYYY-MM-DD'),'time',to_char(b.starts_at AT TIME ZONE 'Africa/Lagos','HH24:MI')) END AS payload,s.reviewed_at AS reviewed,
 CASE WHEN b.status='held' AND b.hold_until<=now() THEN 'expired' ELSE coalesce(b.status,'received') END AS status,
 b.change_request AS change,b.client_reply AS reply,b.counter_kobo::text AS counter,b.client_note AS "clientNote",b.replied_at AS "repliedAt",
 (SELECT CASE WHEN delivered_at IS NOT NULL THEN 'Sent to Gmail' WHEN attempts>=7 THEN 'Failed' WHEN attempts>0 THEN 'Retrying' ELSE 'Queued' END FROM outbox o WHERE o.reference=s.reference AND o.superseded_at IS NULL AND (action='requested' OR action='quoted' OR action LIKE 'quoted:%' OR action LIKE 'offer-declined:%' OR action='held') ORDER BY id DESC LIMIT 1) AS delivery,
 b.revision,b.reason,b.starts_at AS start,b.ends_at AS "end", b.hold_until AS deadline,b.quote_kobo::text AS kobo,b.quote_note AS note,
 ARRAY(SELECT usher_id FROM assignments a WHERE a.reference=s.reference) AS assigned
 FROM submissions s LEFT JOIN bookings b USING(reference)
 WHERE s.kind IN ('contacts','bookings') ORDER BY s.created_at DESC,s.reference`);
  const roster = await db.execute(
    sql`SELECT id,name FROM ushers ORDER BY name`,
  );
  return {
    items: rows.rows,
    roster: roster.rows,
    buffer: config.BUFFER_MINUTES,
    holdHours: config.HOLD_HOURS,
  };
}

export async function operate(
  db: DB,
  config: Settings,
  op: Operation,
  actor: string,
) {
  if (op.action === "decide") {
    if (op.decision === "accept") {
      const { rows } = await db.execute<{ amount: string }>(
        sql`SELECT counter_kobo::text AS amount FROM bookings WHERE reference=${op.reference} AND revision=${op.version}`,
      );
      if (!rows[0]?.amount) throw new ApiError(409, "booking_changed");
      return placeHold(db, config, op.reference, {
        actor,
        kobo: Number(rows[0].amount),
        counterVersion: op.version,
      });
    }
    if (!op.reason.trim()) throw new ApiError(422, "reason_required");
    const reopen = op.decision === "original";
    return db.transaction(async (tx) => {
      const updated = await tx.execute(
        sql`UPDATE bookings SET status=${reopen ? "quoted" : "declined"},reason=${reopen ? null : op.reason},quote_note=${op.reason},client_reply=NULL,quote_token=gen_random_uuid(),revision=revision+1 WHERE reference=${op.reference} AND status='requested' AND client_reply='countered' AND revision=${op.version} AND change_request IS NULL AND starts_at>now()`,
      );
      if (!updated.rowCount) throw new ApiError(409, "booking_changed");
      const notice =
        (reopen ? "quoted:" : "offer-declined:") + crypto.randomUUID();
      await tx.execute(
        sql`INSERT INTO history(reference,action,actor,detail) VALUES(${op.reference},${reopen ? "original price retained" : "counteroffer declined"},${actor},${JSON.stringify({ notice, reason: op.reason })}::jsonb)`,
      );
      await tx.execute(
        sql`INSERT INTO outbox(reference,action) VALUES(${op.reference},${notice})`,
      );
    });
  }
  if ("revision" in op) return changeBooking(db, config, op, actor);
  if (op.action === "hold")
    return placeHold(db, config, op.reference, { actor, kobo: op.kobo });
  await db.transaction(async (tx) => {
    if (op.action === "add") {
      const added = await tx.execute(
        sql`INSERT INTO ushers(name,created_by,created_at) VALUES(${op.name},${actor},now()) ON CONFLICT DO NOTHING`,
      );
      if (!added.rowCount) throw new ApiError(409, "duplicate_name");
      return;
    }
    const ref = op.reference;
    if (op.action === "resend") {
      const lock = await tx.execute(
        sql`UPDATE bookings SET quote_token=coalesce(quote_token,gen_random_uuid()) WHERE reference=${ref} AND status='quoted' AND starts_at>now() AND change_request IS NULL`,
      );
      if (!lock.rowCount) throw new ApiError(409, "quote_closed");
      await tx.execute(
        sql`UPDATE outbox SET superseded_at=now() WHERE reference=${ref} AND delivered_at IS NULL AND (action='quoted' OR action LIKE 'quoted:%')`,
      );
      await record(tx, ref, "quoted:" + crypto.randomUUID(), actor);
      return;
    }
    if (op.action === "quote") {
      const saved =
        await tx.execute(sql`UPDATE bookings SET quote_token=gen_random_uuid(),client_reply=NULL,client_note=NULL,counter_kobo=NULL,replied_at=NULL,quote_kobo=${op.kobo},quote_note=${op.note},quoted_at=now(),status='quoted'
 WHERE reference=${ref} AND status='requested' AND change_request IS NULL AND starts_at>clock_timestamp()`);
      if (!saved.rowCount) throw new ApiError(409, "quote_closed");
      const prior = await tx.execute(
        sql`SELECT 1 FROM outbox WHERE reference=${ref} AND action='quoted'`,
      );
      await record(
        tx,
        ref,
        prior.rowCount ? "quoted:" + crypto.randomUUID() : "quoted",
        actor,
      );
      return;
    }
    if (op.action === "review") {
      const updated = await tx.execute(
        sql`UPDATE submissions SET reviewed_at=now() WHERE reference=${ref} AND kind='contacts' AND reviewed_at IS NULL`,
      );
      if (!updated.rowCount) throw new ApiError(409, "already_reviewed");
    } else {
      // Same lock as holds. Recheck the live window and named worker after waiting.
      await tx.execute(sql`SELECT pg_advisory_xact_lock(731081)`);
      const booking =
        await tx.execute(sql`SELECT reference FROM bookings WHERE reference=${ref}
 AND starts_at>clock_timestamp() AND (status='confirmed' OR (status='held' AND hold_until>clock_timestamp())) FOR UPDATE`);
      if (!booking.rowCount) throw new ApiError(409, "inactive_shift");
      if (op.action === "remove") {
        const deleted = await tx.execute(
          sql`DELETE FROM assignments WHERE reference=${ref} AND usher_id=${op.usher}`,
        );
        if (!deleted.rowCount) throw new ApiError(409, "assignment_changed");
      } else {
        const buffer = config.BUFFER_MINUTES * 2;
        const inserted =
          await tx.execute(sql`INSERT INTO assignments(reference,usher_id,assigned_by)
 SELECT b.reference,u.id,${actor} FROM bookings b CROSS JOIN ushers u
 WHERE b.reference=${ref} AND u.id=${op.usher}
 AND b.ushers>(SELECT count(*) FROM assignments WHERE reference=b.reference)
 AND NOT EXISTS(SELECT 1 FROM bookings other JOIN assignments a ON a.reference=other.reference
 WHERE a.usher_id=u.id AND (other.status='confirmed' OR (other.status='held' AND other.hold_until>clock_timestamp()))
 AND other.starts_at<b.ends_at+make_interval(mins=>${buffer})
 AND other.ends_at>b.starts_at-make_interval(mins=>${buffer}))
 ON CONFLICT DO NOTHING`);
        if (!inserted.rowCount) throw new ApiError(409, "assignment_conflict");
      }
    }
    const event =
      op.action === "review" ? "reviewed" : op.action + ":" + op.usher;
    await tx.execute(
      sql`INSERT INTO history(reference,action,actor) VALUES(${ref},${event},${actor})`,
    );
  });
}
