import "dotenv/config";
import { z } from "zod";
const positive = z.coerce.number().int().positive();
const optionalClaim = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.string().trim().min(1).optional(),
);
const config = z
  .object({
    NEON_AUTH_JWKS_URL: z.url({ protocol: /^https$/ }).optional(),
    NEON_AUTH_ISSUER: optionalClaim,
    NEON_AUTH_AUDIENCE: optionalClaim,
    PORT: positive.max(65535).default(4018),
    CAPACITY: positive.max(10000).default(20),
    BUFFER_MINUTES: z.coerce.number().int().min(0).max(1440).default(60),
    HOLD_HOURS: positive.max(720).default(24),
    DATABASE_URL: z
      .string()
      .regex(/^postgres(ql)?:\/\//)
      .or(z.literal(""))
      .optional(),
    SMTP_HOST: z.string().trim().optional(),
    SMTP_PORT: positive.max(65535).default(2525),
    SMTP_USER: z.string().trim().optional(),
    SMTP_PASS: z.string().optional(),
    OWNER_EMAIL: z.email().or(z.literal("")).optional(),
    STAFF_URL: z
      .url({ protocol: /^https$/ })
      .or(z.literal(""))
      .optional(),
    MAIL_FROM: z.preprocess(
      (value) =>
        typeof value === "string" && value.endsWith("@resend.dev")
          ? undefined
          : value,
      z.email().or(z.literal("")).optional(),
    ),
    NODE_ENV: z
      .enum(["development", "production", "test"])
      .default("development"),
  })
  .refine(
    (v) =>
      !!v.NEON_AUTH_JWKS_URL || (!v.NEON_AUTH_ISSUER && !v.NEON_AUTH_AUDIENCE),
  )
  .refine(
    (v) =>
      [v.SMTP_HOST, v.SMTP_USER, v.SMTP_PASS, v.MAIL_FROM].every(Boolean) ||
      ![v.SMTP_HOST, v.SMTP_USER, v.SMTP_PASS, v.MAIL_FROM].some(Boolean),
  )
  .refine((v) => v.NODE_ENV !== "production" || !!v.DATABASE_URL);
export function settings(env: NodeJS.ProcessEnv = process.env) {
  const r = config.safeParse(env);
  if (!r.success)
    throw new Error(
      "Invalid API configuration. Check backend/.env against .env.example.",
    );
  const data = r.data;
  // Managed Neon Auth uses the branch origin for both JWT claims.
  const origin = data.NEON_AUTH_JWKS_URL
    ? new URL(data.NEON_AUTH_JWKS_URL).origin
    : undefined;
  return {
    ...data,
    NEON_AUTH_ISSUER: data.NEON_AUTH_ISSUER ?? origin,
    NEON_AUTH_AUDIENCE: data.NEON_AUTH_AUDIENCE ?? origin,
  };
}
export type Settings = ReturnType<typeof settings>;
