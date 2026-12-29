import type { components } from "@/types/contract";
export type Enquiry = {
  reference: string;
  created: string;
  revision: number;
  reason: string | null;
  kind: "bookings" | "contacts";
  payload: components["schemas"]["Booking"] & { message?: string };
  reviewed: string | null;
  status: string;
  start: string | null;
  end: string | null;
  deadline: string | null;
  kobo: string | null;
  note: string | null;
  change?: { date: string; time: string; guests: number; ushers: number };
  reply?: string;
  counter?: string;
  clientNote?: string;
  repliedAt?: string;
  delivery?: string;
  assigned: string[];
};
export type Overview = {
  asOf: number;
  items: Enquiry[];
  roster: { id: string; name: string }[];
  buffer: number;
  holdHours: number;
};
export type Update =
  | ({ reference: string; status: string; revision: number } & (
      | { action: "approveChange" | "rejectChange" }
      | { action: "cancel"; reason: string }
      | { action: "reschedule"; date: string; time: string }
    ))
  | { action: "add"; name: string }
  | { action: "assign" | "remove"; reference: string; usher: string }
  | {
      action: "decide";
      reference: string;
      version: number;
      decision: "accept" | "decline" | "original";
      reason: string;
    }
  | { action: "resend"; reference: string }
  | { action: "quote"; reference: string; kobo: number; note: string }
  | { action: "hold"; reference: string; kobo: number; accepted: true }
  | { action: "review"; reference: string };
export type Run = (update: Update) => void;
