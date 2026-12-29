import { z } from "zod";
const reference = z.uuid();
const text = z
  .string()
  .trim()
  .refine((s) => !s.includes("\0"));
export const operation = z.discriminatedUnion("action", [
  z.strictObject({
    action: z.literal("quote"),
    reference,
    kobo: z.number().int().min(1).max(999999999999),
    note: text.max(1000),
  }),
  z.strictObject({
    action: z.literal("hold"),
    reference,
    accepted: z.literal(true),
    kobo: z.number().int().positive(),
  }),
  z.strictObject({ action: z.literal("review"), reference }),
  z.strictObject({ action: z.literal("add"), name: text.min(2).max(100) }),
  z.strictObject({
    action: z.enum(["assign", "remove"]),
    reference,
    usher: z.uuid(),
  }),
]);
export type Operation = z.infer<typeof operation>;
