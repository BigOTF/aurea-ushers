import { z } from "zod";
import { contactFields } from "./contact";
import { lagosToday } from "@/utils/dates";
import { serviceById } from "@/data/services";
const count = z
  .string()
  .regex(/^[1-9]\d{0,5}$/, "Enter a positive whole number");
export const schema = z.object({
  ...contactFields,
  service: z.string().refine((id) => !!serviceById(id), "Choose a service"),
  date: z.iso
    .date("Choose a date")
    .refine((d) => d >= lagosToday(), "Choose today or later"),
  time: z.iso.time({ precision: -1, error: "Choose a start time" }),
  hours: count.refine((v) => Number(v) <= 24, "Use 1 to 24 hours"),
  venue: z.string().max(200).trim().min(2, "Enter the venue address"),
  guests: count,
  ushers: count,
  dress: z.string().max(200),
  notes: z.string().max(2000),
});
