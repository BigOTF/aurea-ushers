import { pageMetadata } from "@/utils/metadata";
export const metadata = pageMetadata(
  "/contact",
  "Contact | Auréa Ushers",
  "Talk to Auréa Ushers about your venue, guest list or an existing staffing request in Lagos.",
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
