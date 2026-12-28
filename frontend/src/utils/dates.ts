export const dateKey = (date: Date) => date.toLocaleDateString("sv-SE");
export const lagosToday = () =>
  new Date().toLocaleDateString("sv-SE", { timeZone: "Africa/Lagos" });
export function endTime(data: { date: string; time: string; hours: string }) {
  return new Date(
    Date.parse(data.date + "T" + data.time + ":00+01:00") +
      Number(data.hours) * 3600000,
  ).toLocaleString("en-GB", {
    timeZone: "Africa/Lagos",
    dateStyle: "medium",
    timeStyle: "short",
  });
}
