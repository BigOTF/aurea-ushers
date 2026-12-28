import { z } from "zod";
export const contactFields = {
  name: z.string().trim().max(120).min(2, "Enter your name"),
  email: z.email("Enter a valid email address").max(254),
  phone: z
    .string()
    .max(30)
    .regex(/^\+?[\d ()-]+$/, "Enter a phone number")
    .refine(
      (v) => /^\d{7,15}$/.test(v.replace(/\D/g, "")),
      "Enter 7 to 15 digits",
    ),
};
