import { z } from "zod";
import { contactFields } from "./contact";
export const enquirySchema = (hiring: boolean) =>
  z.object({
    ...contactFields,
    location: hiring
      ? z.string().trim().max(120).min(2, "Enter your city")
      : z.string(),
    availability: hiring
      ? z.string().trim().max(500).min(3, "Tell us when you can work")
      : z.string(),
    message: z
      .string()
      .trim()
      .min(10, "Write at least 10 characters")
      .max(2000),
  });
