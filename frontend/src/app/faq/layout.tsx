import { pageMetadata } from "@/utils/metadata";
export const metadata = pageMetadata(
  "/faq",
  "Frequently asked questions | Auréa Ushers",
  "Find answers about staffing numbers, dates, quotes, dress codes and joining Auréa Ushers.",
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
