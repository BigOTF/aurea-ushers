import { sql } from "drizzle-orm";
import type { DB } from "../database/connection.js";
import type { Settings } from "../config/env.js";
type Job = {
  id: string;
  reference: string;
  action: string;
  recipient: string;
  kind: string;
  attempts: number;
};
export async function dispatch(db: DB, send: (job: Job) => Promise<void>) {
  // Claim one job for a minute. A crashed worker leaves it eligible for retry.
  const result = await db.execute<Job>(sql`WITH claim AS (
SELECT id FROM outbox WHERE delivered_at IS NULL AND next_attempt<=now() AND attempts<7 ORDER BY next_attempt,id LIMIT 1 FOR UPDATE SKIP LOCKED)
UPDATE outbox o SET attempts=o.attempts+1,next_attempt=now()+interval '1 minute'
FROM claim,submissions s WHERE o.id=claim.id AND s.reference=o.reference
RETURNING o.id,o.reference,o.action,o.attempts,s.kind,s.payload->>'email' AS recipient`);
  const job = result.rows[0];
  if (!job) return false;
  try {
    await send(job);
  } catch {
    await db.execute(
      sql`UPDATE outbox SET next_attempt=now()+make_interval(secs=>${30 * 2 ** job.attempts}) WHERE id=${job.id}`,
    );
    return true;
  }
  await db.execute(
    sql`UPDATE outbox SET delivered_at=now() WHERE id=${job.id}`,
  );
  return true;
}
export function mailer(config: Settings) {
  return async (job: Job) => {
    const text =
      job.action === "held"
        ? "A temporary staffing hold has been placed."
        : job.kind === "bookings"
          ? "We received your staffing request for review. No staff are reserved yet."
          : job.kind === "contacts"
            ? "We received your message."
            : "We received your application.";
    const reply = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: "Bearer " + config.RESEND_API_KEY,
        "Content-Type": "application/json",
        "Idempotency-Key": "aurea/" + job.reference + "/" + job.action,
      },
      body: JSON.stringify({
        from: config.MAIL_FROM,
        to: [job.recipient],
        subject: "Auréa Ushers · Request update",
        text: text + "\nReference: " + job.reference,
      }),
    });
    if (!reply.ok) throw Error("Delivery failed");
  };
}
