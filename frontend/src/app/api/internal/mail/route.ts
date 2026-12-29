import { timingSafeEqual } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import nodemailer from "nodemailer";
import { z } from "zod";

export const runtime = "nodejs";
export const maxDuration = 45;
const message = z.strictObject({
  to: z.tuple([z.email()]),
  replyTo: z.email().optional(),
  subject: z
    .string()
    .max(200)
    .regex(/^[^\r\n]+$/),
  html: z.string().min(1).max(64000).optional(),
  text: z.string().min(1).max(16000),
  messageId: z
    .string()
    .regex(/^<aurea\.[0-9a-f-]+\.[0-9]+@aurea-ushers\.vercel\.app>$/),
});
function authorized(request: Request) {
  const secret = process.env.MAIL_RELAY_SECRET;
  if (!secret || secret.length < 48) return false;
  const expected = Buffer.from("Bearer " + secret),
    actual = Buffer.from(request.headers.get("authorization") ?? "");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
export async function POST(request: Request) {
  if (!authorized(request)) return new Response(null, { status: 401 });
  const user = process.env.GMAIL_USER,
    pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
  if (!user || !pass) return new Response(null, { status: 503 });
  const parsed = message.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  const transport = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user, pass },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 15000,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
  try {
    await transport.sendMail({
      ...parsed.data,
      attachments: parsed.data.html?.includes("cid:brand@aurea")
        ? [
            {
              filename: "aurea.png",
              cid: "brand@aurea",
              content: await readFile(
                join(process.cwd(), "public", "mail-logo.png"),
              ),
            },
          ]
        : [],
      from: { name: "Auréa Ushers", address: user },
    });
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 502 });
  }
}
