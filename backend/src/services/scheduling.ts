import { sql } from "drizzle-orm";
import type { DB, Query } from "../database/connection.js";
import type { Settings } from "../config/env.js";
import { ApiError } from "../utils/api-error.js";
import type { windowFor } from "../utils/time.js";
// Every event gets a buffer on both sides. Count only concurrent demand, including ongoing shifts at the left edge.
export async function available(
  db: Query,
  settings: Settings,
  w: ReturnType<typeof windowFor>,
  exclude?: string,
) {
  const buffer = settings.BUFFER_MINUTES;
  const { rows } = await db.execute<{ peak: number }>(sql`
WITH span AS (SELECT ${w.start}::timestamptz - make_interval(mins=>${buffer}) AS lo,
${w.end}::timestamptz + make_interval(mins=>${buffer}) AS hi),
busy AS (SELECT greatest(starts_at - make_interval(mins=>${buffer}),lo) AS a, ends_at + make_interval(mins=>${buffer}) AS b, ushers FROM bookings CROSS JOIN span
WHERE (status='confirmed' OR (status='held' AND hold_until>clock_timestamp()))
AND reference IS DISTINCT FROM ${exclude ?? null}::uuid AND starts_at<hi + make_interval(mins=>${buffer}) AND ends_at>lo - make_interval(mins=>${buffer})),
edges AS (SELECT a AS point,ushers AS delta FROM busy UNION ALL SELECT b,-ushers FROM busy),
totals AS (SELECT sum(delta) OVER (ORDER BY point) AS used FROM edges)
SELECT coalesce(max(used),0)::int AS peak FROM totals`);
  return rows[0]!.peak + w.ushers <= settings.CAPACITY;
}
export async function record(
  tx: Query,
  reference: string,
  action: string,
  actor?: string,
) {
  await tx.execute(
    sql`INSERT INTO history(reference,action,actor) VALUES(${reference},${action},${actor ?? null})`,
  );
  await tx.execute(
    sql`INSERT INTO outbox(reference,action) VALUES(${reference},${action}) ON CONFLICT DO NOTHING`,
  );
}
export async function placeHold(
  db: DB,
  settings: Settings,
  reference: string,
  acceptance?: {
    actor: string;
    kobo: number;
    token?: string;
    counterVersion?: number;
  },
) {
  return db.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(731081)`);
    if (acceptance?.counterVersion !== undefined) {
      const saved = await tx.execute(
        sql`UPDATE bookings SET quote_kobo=counter_kobo,quote_note='We accepted your proposed price.',revision=revision+1,status='quoted' WHERE reference=${reference} AND status='requested' AND client_reply='countered' AND revision=${acceptance.counterVersion} AND change_request IS NULL AND counter_kobo=${acceptance.kobo}`,
      );
      if (!saved.rowCount) throw new ApiError(409, "booking_changed");
      await tx.execute(
        sql`INSERT INTO history(reference,action,actor) VALUES(${reference},'counteroffer accepted',${acceptance.actor})`,
      );
    }
    const { rows } = await tx.execute<{
      start: string;
      end: string;
      ushers: number;
    }>(
      sql`SELECT starts_at::text AS start,ends_at::text AS "end",ushers FROM bookings WHERE reference=${reference} AND status='quoted' AND change_request IS NULL AND (${acceptance?.token ?? null}::uuid IS NULL OR quote_token=${acceptance?.token ?? null}::uuid) AND quote_kobo IS NOT DISTINCT FROM ${acceptance?.kobo ?? null}::bigint AND starts_at>clock_timestamp() FOR UPDATE`,
    );
    if (!rows[0]) throw new ApiError(409, "quote_required");
    if (!(await available(tx, settings, rows[0])))
      throw new ApiError(409, "capacity_unavailable");
    await tx.execute(
      sql`UPDATE bookings SET status='held',counter_kobo=CASE WHEN ${acceptance?.counterVersion !== undefined}::boolean THEN counter_kobo ELSE NULL END,client_note=NULL,client_reply='accepted',replied_at=now(),accepted_at=clock_timestamp(),hold_until=least(starts_at,clock_timestamp()+make_interval(hours=>${settings.HOLD_HOURS})) WHERE reference=${reference}`,
    );
    await tx.execute(
      sql`UPDATE outbox SET superseded_at=now() WHERE reference=${reference} AND (action IN ('requested','quoted') OR action LIKE 'quoted:%') AND delivered_at IS NULL AND superseded_at IS NULL`,
    );
    if (acceptance?.token)
      await tx.execute(
        sql`INSERT INTO history(reference,action,actor) VALUES(${reference},'accepted','client')`,
      );
    await record(tx, reference, "held", acceptance?.actor);
  });
}
