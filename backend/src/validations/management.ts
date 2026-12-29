import { z } from "zod";
const text = z
  .string()
  .trim()
  .min(1)
  .refine((v) => !v.includes("\0"));
const decision = z.enum([
  "new",
  "shortlisted",
  "interview",
  "accepted",
  "declined",
]);
export const review = z
  .strictObject({ reference: z.uuid(), from: decision, to: decision })
  .refine((v) => v.from !== v.to);
export const deletion = z.strictObject({
  action: z.literal("delete"),
  id: text.max(80),
  version: z.number().int().positive(),
});
export const mediaItem = z.strictObject({
  id: z.uuid(),
  mime: z.enum([
    "image/jpeg",
    "image/png",
    "image/webp",
    "video/mp4",
    "video/webm",
  ]),
  alt: text.max(240),
});
export const article = z.strictObject({
  id: z
    .string()
    .max(80)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  version: z.number().int().nonnegative(),
  published: z.boolean(),
  name: text.max(120),
  area: text.max(140),
  alt: text.max(240),
  brief: text.max(800),
  service: z.enum(["conference", "live", "vip", "dinner", "wedding"]),
  image: z.enum([
    "nigeria/show",
    "nigeria/forum",
    "landing/gala",
    "nigeria/abuja",
    "nigeria/group",
    "nigeria/anambra",
  ]),
  media: z.array(mediaItem).max(8).optional(),
  stations: z.array(text.max(100)).length(3),
  plan: z.array(text.max(1000)).length(3),
});
