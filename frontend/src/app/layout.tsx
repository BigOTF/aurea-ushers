import { Header, Footer } from "@/components/layout/navigation";
import type { Metadata } from "next";
import { MotionProvider } from "@/providers/motion-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Auréa Ushers",
  description:
    "Event staffing, guest registration, VIP hosts and floor support for events in Lagos, Nigeria.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className="[scrollbar-width:none] [&::-webkit-scrollbar]:hidden scroll-pt-22"
    >
      <body className="bg-white text-black antialiased [&_*]:[scrollbar-width:none] [&_*::-webkit-scrollbar]:hidden [&_button:enabled]:cursor-pointer [&_button:disabled]:cursor-not-allowed [&_a[href]]:cursor-pointer [&_[role=button]:not([aria-disabled=true])]:cursor-pointer [&_label:has(input:is([type=radio],[type=checkbox]):enabled)]:cursor-pointer [&_input:is([type=checkbox],[type=radio]):enabled]:cursor-pointer">
        <MotionProvider>
          <Header />
          <main id="content" tabIndex={-1}>
            {children}
          </main>
          <Footer />
        </MotionProvider>
      </body>
    </html>
  );
}
