import { brand } from "../utils/mail-logo.js";
import { emailHtml } from "./email.js";
import nodemailer from "nodemailer";
import type { SendMailOptions } from "nodemailer";
import { displayReference } from "../utils/reference.js";
import { sql } from "drizzle-orm";
import type { DB } from "../database/connection.js";
import type { Settings } from "../config/env.js";
type Job = {
  id: string;
  reference: string;
  action: string;
  recipient: string;
  kind: string;
  payload?: {
    name: string;
    service?: string;
    hours?: number;
    venue?: string;
    guests?: number;
    ushers?: number;
    dress?: string;
  };
  start?: Date;
  attempts: number;
  counter?: string;
  token?: string;
  kobo?: string;
  note?: string;
  deadline?: Date;
  snapshot?: { to?: string; amount?: number };
};
export async function dispatch(
  db: DB,
  send: (job: Job) => Promise<void>,
  includeOwner = true,
) {
  // Claim one job for a minute. A crashed worker leaves it eligible for retry.
  const result = await db.execute<Job>(sql`WITH claim AS (
SELECT j.id FROM outbox j WHERE j.delivered_at IS NULL AND j.superseded_at IS NULL
AND (${includeOwner}::boolean OR j.action NOT LIKE 'owner%') AND j.next_attempt<=now() AND j.attempts<7 AND NOT EXISTS (
SELECT 1 FROM outbox prior WHERE prior.reference=j.reference AND prior.id<j.id
AND (prior.action LIKE 'owner%')=(j.action LIKE 'owner%') AND prior.delivered_at IS NULL AND prior.superseded_at IS NULL AND prior.attempts<7)
ORDER BY j.next_attempt,j.id LIMIT 1 FOR UPDATE SKIP LOCKED)
UPDATE outbox o SET attempts=o.attempts+1,next_attempt=now()+interval '1 minute'
FROM claim,submissions s LEFT JOIN bookings b ON b.reference=s.reference WHERE o.id=claim.id AND s.reference=o.reference
RETURNING o.id,o.snapshot,o.reference,o.action,o.attempts,s.kind,CASE WHEN b.reference IS NULL THEN s.payload ELSE s.payload||jsonb_build_object('guests',coalesce(b.current_guests,(s.payload->>'guests')::int),'ushers',b.ushers) END AS payload,b.starts_at AS start,s.payload->>'email' AS recipient,b.counter_kobo AS counter,b.quote_token AS token,b.quote_kobo AS kobo,b.quote_note AS note,b.hold_until AS deadline`);
  const job = result.rows[0];
  if (!job) return false;
  if (
    job.action === "held" &&
    job.deadline &&
    new Date(job.deadline).getTime() <= Date.now()
  ) {
    await db.execute(
      sql`UPDATE outbox SET superseded_at=now() WHERE id=${job.id}`,
    );
    return true;
  }
  try {
    await send(job);
  } catch (error) {
    if (error instanceof UnconfiguredRelay) {
      await db.execute(
        sql`UPDATE outbox SET attempts=attempts-1,next_attempt=now()+interval '5 minutes' WHERE id=${job.id}`,
      );
      return true;
    }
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
class UnconfiguredRelay extends Error {}
function gmailRelay(config: Settings) {
  if (!config.MAIL_RELAY_SECRET || !config.STAFF_URL)
    throw Error("Missing Gmail relay settings");
  const endpoint = new URL("/api/internal/mail", config.STAFF_URL);
  return {
    async sendMail(message: SendMailOptions) {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: "Bearer " + config.MAIL_RELAY_SECRET,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(message),
        signal: AbortSignal.timeout(40000),
        redirect: "error",
      });
      if (response.status !== 204)
        console.error("Mail relay HTTP", response.status);
      if (response.status === 503 || response.status === 401)
        throw new UnconfiguredRelay();
      if (response.status !== 204) throw Error("Gmail delivery failed");
    },
  };
}
export function mailer(
  config: Settings,
  transport: {
    sendMail: (message: SendMailOptions) => Promise<unknown>;
  } = gmailRelay(config),
) {
  return async (job: Job) => {
    const quoted = job.action === "quoted" || job.action.startsWith("quoted:");
    const changeAlert = job.action.startsWith("owner-change:");
    const counterAlert = job.action.startsWith("owner-counter:");
    const owner = job.action.startsWith("owner");
    const declined = job.action.startsWith("offer-declined:");
    const held = job.action === "held";
    const cost = (v: number | string) =>
      new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
      }).format(Number(v) / 100);
    const price =
      counterAlert && job.snapshot?.amount
        ? cost(job.snapshot.amount)
        : (held || quoted) && job.kobo
          ? cost(job.kobo)
          : undefined;
    const approved = job.action.startsWith("change_approved:");
    const rejected = job.action.startsWith("change_declined:");
    const access = job.action.startsWith("access:");
    const recipient = owner ? config.OWNER_EMAIL : job.recipient;
    if (!recipient) throw Error("Missing mail recipient");
    const code = displayReference(job.reference);
    const title = counterAlert
      ? "New counteroffer"
      : declined
        ? "Counteroffer declined"
        : held && job.counter
          ? "Your offer was accepted"
          : held
            ? "Your staffing hold"
            : quoted && job.counter
              ? "Our original quote"
              : changeAlert
                ? "Booking change requested"
                : approved
                  ? "Booking change approved"
                  : rejected
                    ? "Booking change declined"
                    : access
                      ? "Your private booking link"
                      : owner
                        ? job.kind === "bookings"
                          ? "New quote request"
                          : job.kind === "applications"
                            ? "New usher application"
                            : "New contact message"
                        : quoted
                          ? "Your staffing quote"
                          : job.action === "requested"
                            ? "Staffing request received"
                            : "Request update";
    const p = job.payload;
    const services: Record<string, string> = {
      conference: "Corporate events",
      live: "Live shows",
      vip: "VIP hospitality",
      dinner: "Private celebrations",
      wedding: "Wedding ushering",
    };
    const details =
      job.kind === "bookings" && p && job.start && (owner || quoted || approved)
        ? [
            "Service: " + services[p.service!],
            "Start: " +
              new Date(job.start).toLocaleString("en-GB", {
                timeZone: "Africa/Lagos",
                dateStyle: "medium",
                timeStyle: "short",
              }) +
              " WAT",
            "Duration: " + p.hours + " hours",
            "Venue: " + p.venue,
            "Guests: " + p.guests,
            "Ushers: " + p.ushers,
            p.dress ? "Dress code: " + p.dress : "",
          ]
            .filter(Boolean)
            .join("\n")
        : "";
    const text = counterAlert
      ? "The client proposed " +
        price +
        ". Review their message in the staff inbox."
      : declined
        ? "We can’t accept your proposed total. This request is closed.\n\n" +
          job.note
        : approved
          ? "Your updated event details are below. Your agreed price is unchanged."
          : rejected
            ? "Your requested changes could not be approved. Your original event details still apply."
            : access
              ? "Use the private link below to review your booking or request changes."
              : owner
                ? [
                    title,
                    p?.name,
                    config.STAFF_URL
                      ? config.STAFF_URL +
                        (job.kind === "applications" ? "?view=recruitment" : "")
                      : "Open the staff dashboard to review.",
                  ]
                    .filter(Boolean)
                    .join("\n")
                : job.action.startsWith("cancelled:")
                  ? "Your event staffing booking has been cancelled. Contact us if you have any questions."
                  : job.action.startsWith("rescheduled:")
                    ? "Your event has been moved to " +
                      new Date(job.snapshot!.to!).toLocaleString("en-GB", {
                        timeZone: "Africa/Lagos",
                      }) +
                      " Lagos time."
                    : quoted
                      ? "Staffing total: " +
                        new Intl.NumberFormat("en-NG", {
                          style: "currency",
                          currency: "NGN",
                        }).format(Number(job.kobo) / 100) +
                        (job.note ? "\n\nQuote details\n" + job.note : "") +
                        (job.counter
                          ? "\n\nPlease accept or decline the original total. Your date is not yet reserved."
                          : "\n\nOpen your private quote to accept, decline or propose a different total. Your date is not yet reserved.")
                      : job.action === "held"
                        ? (job.counter
                            ? "We accepted your offer of " + price + ". "
                            : "") +
                          "Your temporary hold ends at " +
                          new Date(job.deadline!).toLocaleString("en-GB", {
                            timeZone: "Africa/Lagos",
                          }) +
                          " Lagos time."
                        : job.kind === "bookings"
                          ? "We received your staffing request for review. No staff are reserved yet."
                          : job.kind === "contacts"
                            ? "We received your message."
                            : "We received your application.";
    const url =
      !owner &&
      job.token &&
      config.STAFF_URL &&
      !job.action.startsWith("cancelled:")
        ? new URL("/quote#" + job.token, config.STAFF_URL).href
        : "";
    if ((quoted || access) && !url) throw new UnconfiguredRelay();
    const link = url ? "Private booking link (do not forward):\n" + url : "";
    await transport.sendMail({
      html: emailHtml({
        title,
        code,
        text: quoted
          ? text.slice(text.indexOf("\n\n") + 2)
          : owner && !counterAlert
            ? (p?.name || "A new enquiry") +
              " · Open your staff inbox to review."
            : text,
        details,
        url: owner ? config.STAFF_URL || "" : url,
        quoted,
        price,
        owner,
      }),
      messageId:
        "<aurea." + job.reference + "." + job.id + "@aurea-ushers.vercel.app>",
      to: [recipient],
      replyTo: owner ? job.recipient : config.OWNER_EMAIL || undefined,
      subject: "Auréa Ushers · " + title + " · " + code,
      text: ["Reference: " + code, text, link, details]
        .filter(Boolean)
        .join("\n\n"),
    });
  };
}

export function configuredMailer(config: Settings) {
  if (config.MAIL_RELAY_SECRET) return mailer(config);
  const user = config.GMAIL_USER;
  const pass = config.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
  if (config.NODE_ENV !== "development" || !user || !pass || !config.STAFF_URL)
    return;
  const transport = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 15000,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
  return mailer(config, {
    sendMail: (message) =>
      transport.sendMail({
        ...message,
        attachments: [
          {
            filename: "aurea.png",
            cid: "brand@aurea",
            content: Buffer.from(brand, "base64"),
          },
        ],
        from: { name: "Auréa Ushers", address: user },
      }),
  });
}
