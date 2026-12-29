import { sql } from "drizzle-orm";
import type { DB } from "../database/connection.js";
import type { Settings } from "../config/env.js";
import type { Operation } from "../validations/operations.js";
import { ApiError } from "../utils/api-error.js";
import { windowFor } from "../utils/time.js";
import { available } from "./scheduling.js";

export async function changeBooking(
  db: DB,
  config: Settings,
  op: Extract<Operation, { revision: number }>,
  actor: string,
) {
  await db.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(731081)`);
    const ref = op.reference;
    const { rows } = await tx.execute<{
      start: Date;
      hours: number;
      ushers: number;
      status: string;
      change: {
        date: string;
        time: string;
        guests: number;
        ushers: number;
      } | null;
    }>(sql`SELECT change_request AS change,starts_at AS start,extract(epoch from ends_at-starts_at)::int/3600 as hours,ushers,status FROM bookings
WHERE reference=${ref} AND revision=${op.revision} AND status=${op.status} AND starts_at>clock_timestamp()
AND (status!='held' OR hold_until>clock_timestamp()) FOR UPDATE`);
    const b = rows[0];
    if (!b) throw new ApiError(409, "booking_changed");
    let action = "cancelled";
    let detail: Record<string, string> = {
      from: new Date(b.start).toISOString(),
      status: b.status,
    };
    if (op.action === "rejectChange") {
      if (!b.change) throw new ApiError(409, "booking_changed");
      action = "change_declined";
      await tx.execute(
        sql`UPDATE bookings SET change_request=NULL,revision=revision+1 WHERE reference=${ref}`,
      );
    } else if (op.action === "cancel") {
      detail.reason = op.reason;
      await tx.execute(
        sql`UPDATE bookings SET change_request=NULL,status='cancelled',hold_until=NULL,reason=${op.reason},revision=revision+1 WHERE reference=${ref}`,
      );
      await tx.execute(sql`DELETE FROM assignments WHERE reference=${ref}`);
    } else {
      if (
        (op.action === "reschedule" && b.change) ||
        (op.action === "approveChange" && !b.change)
      )
        throw new ApiError(409, "booking_changed");
      const slot =
        op.action === "reschedule" ? { ...op, ushers: b.ushers } : b.change!;
      const w = windowFor({ ...slot, hours: b.hours });
      const assigned = await tx.execute(
        sql`SELECT 1 FROM assignments WHERE reference=${ref}`,
      );
      if ((assigned.rowCount ?? 0) > w.ushers)
        throw new ApiError(409, "too_many_assigned");
      if (!b.change && w.start === new Date(b.start).toISOString())
        throw new ApiError(422, "same_time");
      if (!(await available(tx, config, w, ref)))
        throw new ApiError(409, "capacity_unavailable");
      const pad = 2 * config.BUFFER_MINUTES;
      const conflicts =
        await tx.execute(sql`SELECT 1 FROM assignments current_team
JOIN assignments other USING(usher_id) JOIN bookings shift ON shift.reference=other.reference
WHERE current_team.reference=${ref} AND other.reference<>${ref}
AND (shift.status='confirmed' OR (shift.status='held' AND shift.hold_until>clock_timestamp()))
AND shift.starts_at<${w.end}::timestamptz+make_interval(mins=>${pad})
AND shift.ends_at>${w.start}::timestamptz-make_interval(mins=>${pad}) LIMIT 1`);
      if (conflicts.rowCount) throw new ApiError(409, "shift_conflict");
      await tx.execute(sql`UPDATE bookings SET change_request=NULL,current_guests=coalesce(${b.change?.guests ?? null}::int,current_guests),ushers=${w.ushers},quote_token=gen_random_uuid(), starts_at=${w.start},ends_at=${w.end},revision=revision+1,
hold_until=CASE WHEN status='held' THEN least(hold_until,${w.start}::timestamptz) ELSE hold_until END WHERE reference=${ref}`);
      detail.to = w.start;
      action = b.change ? "change_approved" : "rescheduled";
    }
    const notice = action + ":" + (op.revision + 1);
    const snapshot = JSON.stringify({ ...detail, notice });
    await tx.execute(
      sql`UPDATE outbox SET superseded_at=now() WHERE reference=${ref} AND delivered_at IS NULL AND superseded_at IS NULL AND (${op.action === "cancel"} OR action LIKE 'rescheduled:%')`,
    );
    await tx.execute(
      sql`INSERT INTO history(reference,action,actor,detail) VALUES(${ref},${action},${actor},${snapshot}::jsonb)`,
    );
    await tx.execute(
      sql`INSERT INTO outbox(reference,action,snapshot) VALUES(${ref},${notice},${snapshot}::jsonb)`,
    );
  });
}
