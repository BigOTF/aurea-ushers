import type { components } from "@/types/contract";
type Models = components["schemas"];
export type Receipt = Models["Receipt"];
export type Submission =
  | { kind: "bookings"; body: Models["Booking"] }
  | { kind: "contacts"; body: Models["Contact"] }
  | { kind: "applications"; body: Models["Application"] };
export class RequestProblem extends Error {}
async function post(path: string, body: unknown, key?: string) {
  const response = await fetch("/api/v1/" + path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(key ? { "Idempotency-Key": key } : {}),
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(12000),
  });
  const result = await response.json();
  if (!response.ok) {
    if (result.error === "capacity_unavailable")
      throw new RequestProblem(
        "That team size is unavailable. Change the time or number of ushers.",
      );
    if (result.error === "future_start_required")
      throw new RequestProblem("Choose a future start time in Lagos.");
    if (response.status === 429)
      throw new RequestProblem("Please wait a minute before trying again.");
    if (response.status === 422)
      throw new RequestProblem("Please check your details and try again.");
    throw new Error();
  }
  return result;
}
export async function checkAvailability(slot: Models["Slot"]) {
  const result = await post("availability", slot);
  if (typeof result.available !== "boolean") throw new Error();
  return result.available as boolean;
}
export async function send(request: Submission, key: string): Promise<Receipt> {
  const result = await post(request.kind, request.body, key);
  if (
    typeof result.reference !== "string" ||
    result.status !== (request.kind === "bookings" ? "requested" : "received")
  )
    throw new Error();
  return result;
}
