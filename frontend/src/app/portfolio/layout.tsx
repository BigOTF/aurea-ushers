import { pageMetadata } from "@/utils/metadata";
export const metadata = pageMetadata(
  "/portfolio",
  "Event plans | Auréa Ushers",
  "Explore staffing plans for events in Nigeria, from venue entry and accreditation to guest departures.",
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
