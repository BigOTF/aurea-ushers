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
export const fieldStyle =
  "mt-2 block w-full min-w-0 border border-black/30 bg-white p-3 text-base font-normal focus:outline-black";
export const errorStyle = "mt-1 block text-sm text-red-800";
