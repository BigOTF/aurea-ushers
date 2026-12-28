export const services = [
  {
    id: "wedding",
    name: "Wedding ushering",
    copy: "We welcome both families, check the seating plan and guide guests between the ceremony, photographs and reception.",
  },
  {
    id: "conference",
    name: "Corporate events",
    copy: "A staffed registration desk, badge collection and clear directions between sessions keep delegates moving.",
  },
  {
    id: "dinner",
    name: "Private celebrations",
    copy: "From milestone birthdays to intimate dinners, we coordinate arrivals, table assignments and surprise entrances.",
  },
  {
    id: "vip",
    name: "VIP hospitality",
    copy: "A dedicated host meets each named guest at the agreed entrance and coordinates their escort, seating and departure.",
  },
  {
    id: "live",
    name: "Live shows",
    copy: "From the first ticket scan to the final encore, ushers guide groups to the correct entrance, coordinate access with security and help people find their way out.",
  },
] as const;
export const serviceById = (id?: string) => services.find((s) => s.id === id);
