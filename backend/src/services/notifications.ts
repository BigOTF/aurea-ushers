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
  kobo?: string;
  note?: string;
  deadline?: Date;
  snapshot?: { to?: string };
};
export async function dispatch(db: DB, send: (job: Job) => Promise<void>) {
  // Claim one job for a minute. A crashed worker leaves it eligible for retry.
  const result = await db.execute<Job>(sql`WITH claim AS (
SELECT id FROM outbox WHERE delivered_at IS NULL AND next_attempt<=now() AND attempts<7 ORDER BY next_attempt,id LIMIT 1 FOR UPDATE SKIP LOCKED)
UPDATE outbox o SET attempts=o.attempts+1,next_attempt=now()+interval '1 minute'
FROM claim,submissions s LEFT JOIN bookings b ON b.reference=s.reference WHERE o.id=claim.id AND s.reference=o.reference
RETURNING o.id,o.snapshot,o.reference,o.action,o.attempts,s.kind,s.payload->>'email' AS recipient,b.quote_kobo AS kobo,b.quote_note AS note,b.hold_until AS deadline`);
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
    const text = job.action.startsWith("cancelled:")
      ? "Your event staffing booking has been cancelled. Contact us if you have any questions."
      : job.action.startsWith("rescheduled:")
        ? "Your event has been moved to " +
          new Date(job.snapshot!.to!).toLocaleString("en-GB", {
            timeZone: "Africa/Lagos",
          }) +
          " Lagos time."
        : job.action === "quoted"
          ? "Your staffing quote is " +
            new Intl.NumberFormat("en-NG", {
              style: "currency",
              currency: "NGN",
            }).format(Number(job.kobo) / 100) +
            ". " +
            (job.note || "") +
            " Contact the agency to accept. Your date is not yet reserved."
          : job.action === "held"
            ? "Your temporary hold ends at " +
              new Date(job.deadline!).toLocaleString("en-GB", {
                timeZone: "Africa/Lagos",
              }) +
              " Lagos time."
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
