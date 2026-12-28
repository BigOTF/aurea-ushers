import { ApiError } from "../utils/api-error.js";
import type { components } from "../types/contract.js";
export function windowFor(slot: components["schemas"]["Slot"]) {
  const start = Date.parse(slot.date + "T" + slot.time + ":00+01:00");
  if (!Number.isFinite(start) || start <= Date.now())
    throw new ApiError(422, "future_start_required");
  return {
    start: new Date(start).toISOString(),
    end: new Date(start + slot.hours * 3600000).toISOString(),
    ushers: slot.ushers,
  };
}
