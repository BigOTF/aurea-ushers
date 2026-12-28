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
      <body className="bg-white text-black antialiased">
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
