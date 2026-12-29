import { sql } from "drizzle-orm";
import { ApiError } from "../utils/api-error.js";
import type { Settings } from "../config/env.js";
import type { DB } from "../database/connection.js";
import type { submission } from "../validations/intake.js";
import { record, available } from "./scheduling.js";
import { windowFor } from "../utils/time.js";
export async function submit(
  db: DB,
  config: Settings,
  { body, key, kind }: ReturnType<typeof submission>,
) {
  const payload = JSON.stringify(body);
  const status = kind === "bookings" ? "requested" : "received";
  return db.transaction(async (tx) => {
    const created = await tx.execute<{
      reference: string;
    }>(sql`INSERT INTO submissions(request_key,kind,payload)
VALUES(${key},${kind},${payload}::jsonb) ON CONFLICT(request_key) DO NOTHING RETURNING reference`);
    const row = created.rows[0];
    if (!row) {
      const prior = await tx.execute<{ reference: string }>(
        sql`SELECT reference FROM submissions WHERE request_key=${key} AND kind=${kind} AND payload=${payload}::jsonb`,
      );
      if (!prior.rows[0]) throw new ApiError(409, "key_conflict");
      return { ...prior.rows[0], status };
    }
    if ("service" in body) {
      const event = windowFor(body);
      if (!(await available(tx, config, event)))
        throw new ApiError(409, "capacity_unavailable");
      await tx.execute(
        sql`INSERT INTO bookings(reference,starts_at,ends_at,ushers) VALUES(${row.reference},${event.start},${event.end},${event.ushers})`,
      );
    }
    await record(tx, row.reference, status);
    if (config.OWNER_EMAIL || config.GMAIL_USER)
      await tx.execute(
        sql`INSERT INTO outbox(reference,action) VALUES(${row.reference},'owner') ON CONFLICT DO NOTHING`,
      );
    return { ...row, status };
  });
}
