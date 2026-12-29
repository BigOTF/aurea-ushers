import type { Enquiry } from "@/types/operations";
export const displayTime = (value: string) =>
  new Date(value).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  });
export const dayOf = (value: string) =>
  new Date(value).toLocaleDateString("sv-SE", { timeZone: "Africa/Lagos" });
export const money = (kobo: string) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(
    Number(kobo) / 100,
  );
export function active(e: Enquiry, now: number) {
  return (
    e.status === "confirmed" ||
    (e.status === "held" && Date.parse(e.deadline!) > now)
  );
}
export function busy(
  shift: Enquiry,
  id: string,
  items: Enquiry[],
  buffer: number,
  now: number,
) {
  const padding = buffer * 120000;
  return items.find(
    (other) =>
      other.reference !== shift.reference &&
      active(other, now) &&
      other.assigned.includes(id) &&
      Date.parse(other.start!) < Date.parse(shift.end!) + padding &&
      Date.parse(other.end!) > Date.parse(shift.start!) - padding,
  );
}
export function onDate(e: Enquiry, day: string) {
  return (
    !!e.start &&
    dayOf(e.start) <= day &&
    dayOf(new Date(Date.parse(e.end!) - 1).toISOString()) >= day
  );
}
