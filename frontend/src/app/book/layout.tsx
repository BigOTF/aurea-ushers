import { pageMetadata } from "@/utils/metadata";
export const metadata = pageMetadata(
  "/book",
  "Plan an event | Auréa Ushers",
  "Choose your event date, venue and staffing needs to request a personalised quote from Auréa Ushers.",
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
