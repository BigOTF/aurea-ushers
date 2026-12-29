import { Quote } from "@/features/booking/quote";
export const metadata = {
  title: "Your staffing quote | Auréa Ushers",
  description:
    "Review your private event staffing quote and respond to the agency.",
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};
export default function Page() {
  return <Quote />;
}
