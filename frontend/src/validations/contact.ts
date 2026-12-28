import { z } from "zod";
export const contactFields = {
  name: z.string().trim().min(2, "Enter your name"),
  email: z.email("Enter a valid email address"),
  phone: z
    .string()
    .regex(/^\+?[\d ()-]+$/, "Enter a phone number")
    .refine(
      (v) => /^\d{7,15}$/.test(v.replace(/\D/g, "")),
      "Enter 7 to 15 digits",
    ),
};
