import { Header, Footer } from "@/components/navigation";
import type { Metadata } from "next";
import { MotionProvider } from "@/components/motion-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Auréa Ushers",
  description: "Grace in Every Detail.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className="has-[#welcome]:[scrollbar-width:none] has-[#welcome]:[&::-webkit-scrollbar]:hidden"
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
