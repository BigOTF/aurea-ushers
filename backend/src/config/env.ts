import "dotenv/config";
import { z } from "zod";
const positive = z.coerce.number().int().positive();
const config = z
  .object({
    PORT: positive.max(65535).default(4018),
    CAPACITY: positive.max(10000).default(20),
    BUFFER_MINUTES: z.coerce.number().int().min(0).max(1440).default(60),
    HOLD_HOURS: positive.max(720).default(24),
    DATABASE_URL: z
      .string()
      .regex(/^postgres(ql)?:\/\//)
      .or(z.literal(""))
      .optional(),
    RESEND_API_KEY: z.string().optional(),
    MAIL_FROM: z.email().or(z.literal("")).optional(),
    NODE_ENV: z
      .enum(["development", "production", "test"])
      .default("development"),
  })
  .refine((v) => !!v.RESEND_API_KEY === !!v.MAIL_FROM)
  .refine((v) => v.NODE_ENV !== "production" || !!v.DATABASE_URL);
export function settings(env: NodeJS.ProcessEnv = process.env) {
  const r = config.safeParse(env);
  if (!r.success)
    throw new Error(
      "Invalid API configuration. Check backend/.env against .env.example.",
    );
  return r.data;
}
export type Settings = ReturnType<typeof settings>;
