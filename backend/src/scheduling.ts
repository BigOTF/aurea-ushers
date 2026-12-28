import { sql } from "drizzle-orm";
import type { DB, Query } from "./db.js";
import type { Settings } from "./config.js";
import { ApiError } from "./app.js";
import type { components } from "./contract.js";
export function windowFor(slot: components["schemas"]["Slot"]) {
  const start = Date.parse(slot.date + "T" + slot.time + ":00+01:00");
  if (!Number.isFinite(start) || start <= Date.now())
    throw new ApiError(422, "future_start_required");
  return {
    start: new Date(start).toISOString(),
    end: new Date(start + slot.hours * 3600000).toISOString(),
    ushers: slot.ushers,
  };
}
// Every event gets a buffer on both sides. Count only concurrent demand, including ongoing shifts at the left edge.
export async function available(
  db: Query,
  settings: Settings,
  w: ReturnType<typeof windowFor>,
) {
  const buffer = settings.BUFFER_MINUTES;
  const { rows } = await db.execute<{ peak: number }>(sql`
WITH span AS (SELECT ${w.start}::timestamptz - make_interval(mins=>${buffer}) AS lo,
${w.end}::timestamptz + make_interval(mins=>${buffer}) AS hi),
busy AS (SELECT greatest(starts_at - make_interval(mins=>${buffer}),lo) AS a, ends_at + make_interval(mins=>${buffer}) AS b, ushers FROM bookings CROSS JOIN span
WHERE (status='confirmed' OR (status='held' AND hold_until>clock_timestamp()))
AND starts_at<hi + make_interval(mins=>${buffer}) AND ends_at>lo - make_interval(mins=>${buffer})),
edges AS (SELECT a AS point,ushers AS delta FROM busy UNION ALL SELECT b,-ushers FROM busy),
totals AS (SELECT sum(delta) OVER (ORDER BY point) AS used FROM edges)
SELECT coalesce(max(used),0)::int AS peak FROM totals`);
  return rows[0]!.peak + w.ushers <= settings.CAPACITY;
}
export async function record(tx: Query, reference: string, action: string) {
  await tx.execute(
    sql`INSERT INTO history(reference,action) VALUES(${reference},${action})`,
  );
  await tx.execute(
    sql`INSERT INTO outbox(reference,action) VALUES(${reference},${action}) ON CONFLICT DO NOTHING`,
  );
}
// Internal only. Staff authorization and quote acceptance belong to the next phase.
export async function placeHold(db: DB, settings: Settings, reference: string) {
  return db.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(731081)`);
    const { rows } = await tx.execute<{
      start: string;
      end: string;
      ushers: number;
    }>(
      sql`SELECT starts_at::text AS start,ends_at::text AS "end",ushers FROM bookings WHERE reference=${reference} AND status='quoted' AND starts_at>clock_timestamp() FOR UPDATE`,
    );
    if (!rows[0]) throw new ApiError(409, "quote_required");
    if (!(await available(tx, settings, rows[0])))
      throw new ApiError(409, "capacity_unavailable");
    await tx.execute(
      sql`UPDATE bookings SET status='held',hold_until=clock_timestamp()+make_interval(hours=>${settings.HOLD_HOURS}) WHERE reference=${reference}`,
    );
    await record(tx, reference, "held");
  });
}
