import { z } from "zod";
const reference = z.uuid();
const text = z
  .string()
  .trim()
  .refine((s) => !s.includes("\0"));
const change = {
  reference,
  revision: z.number().int().nonnegative(),
  status: z.enum(["requested", "quoted", "held", "confirmed"]),
};
export const operation = z.discriminatedUnion("action", [
  z.strictObject({
    action: z.literal("decide"),
    reference,
    version: z.number().int().nonnegative(),
    decision: z.enum(["accept", "decline", "original"]),
    reason: text.max(1000),
  }),
  z.strictObject({
    ...change,
    action: z.enum(["approveChange", "rejectChange"]),
  }),
  z.strictObject({
    ...change,
    action: z.literal("cancel"),
    reason: text.min(3).max(500),
  }),
  z.strictObject({
    ...change,
    action: z.literal("reschedule"),
    date: z.iso.date(),
    time: z.iso.time({ precision: -1 }),
  }),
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
  z.strictObject({ action: z.literal("resend"), reference }),
  z.strictObject({ action: z.literal("review"), reference }),
  z.strictObject({ action: z.literal("add"), name: text.min(2).max(100) }),
  z.strictObject({
    action: z.enum(["assign", "remove"]),
    reference,
    usher: z.uuid(),
  }),
]);
export type Operation = z.infer<typeof operation>;
