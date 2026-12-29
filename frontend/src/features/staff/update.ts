"use server";
import { operationsRequest } from "@/services/operations";
import type { Update } from "@/types/operations";
import { revalidatePath } from "next/cache";
const issues: Record<string, string> = {
  too_many_assigned:
    "Remove extra assigned ushers before approving a smaller team.",
  same_time: "Choose a different date or time.",
  booking_changed: "This booking changed. Refresh before trying again.",
  shift_conflict:
    "An assigned usher has an overlapping shift. The original booking is unchanged.",
  future_start_required: "Choose a future time in Lagos.",
  assignment_conflict:
    "That usher is busy or this team is full. Refresh to see the latest assignments.",
  assignment_changed:
    "This assignment has already changed. Refresh to continue.",
  capacity_unavailable:
    "There aren’t enough ushers for this time. No hold was placed.",
  duplicate_name: "That name is on the roster. Use a distinct full name.",
  quote_closed: "This event has started or already has a quote.",
  quote_required:
    "Refresh and check the current quote before recording acceptance.",
  inactive_shift: "This event has started or its hold has expired.",
  invalid_operation: "Check the details and try again.",
  already_reviewed: "This message was already reviewed.",
};
export async function updateStaff(input: Update) {
  if (!input || !input.action) return "Choose an action.";
  try {
    const response = await operationsRequest(input);
    if (response.status === 401 || response.status === 403)
      return "Access changed. Sign in again.";
    if (!response.ok)
      return (
        issues[(await response.json()).error] ||
        "Refresh to check the latest details."
      );
    revalidatePath("/staff");
    return "";
  } catch {
    return "We couldn’t verify the change. Refresh before trying again.";
  }
}
