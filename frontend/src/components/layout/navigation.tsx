"use client";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Dialog } from "radix-ui";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { wrap, Wordmark } from "@/components/layout/brand";
const links = [
  ["/", "Home"],
  ["/about", "About"],
  ["/services", "Services"],
  ["/portfolio", "Portfolio"],
  ["/faq", "FAQ"],
  ["/contact", "Contact"],
];
function Links({ mobile = false }) {
  const path = usePathname();
  return (
    <nav
      aria-label="Main"
      className={
        mobile
          ? "flex flex-col text-black"
          : "hidden items-center gap-8 lg:flex"
      }
    >
      {links.map(([href, text]) => {
        const link = (
          <Link
            key={href}
            href={href}
            aria-current={
              path === href || path.startsWith(href + "/") ? "page" : undefined
            }
            className="relative py-3 text-sm font-semibold hover:opacity-75 max-lg:border-b max-lg:border-neutral-200 max-lg:py-5 max-lg:text-2xl"
          >
            {text}
            {!mobile && (path === href || path.startsWith(href + "/")) && (
              <motion.span
                layoutId="public-current"
                transition={{ duration: 0.55, ease: "easeOut" }}
                className="absolute inset-x-0 bottom-1 h-0.5 bg-current"
              />
            )}
          </Link>
        );
        return mobile ? (
          <Dialog.Close asChild key={href}>
            {link}
          </Dialog.Close>
        ) : (
          link
        );
      })}
    </nav>
  );
}
export function Header() {
  const { scrollY } = useScroll();
  const [raised, raise] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => raise(y > 32));
  const path = usePathname();
  if (path === "/staff" || path.startsWith("/staff/")) return null;
  const booking = path === "/book";
  const transparent = path === "/" && !raised;
  return (
    <header
      className={
        "sticky top-0 z-30 border-b motion-safe:transition-colors motion-safe:duration-500 " +
        (transparent
          ? "border-white/20 bg-linear-to-b from-black/70 to-black/10 text-white"
          : "border-black/10 bg-white/95 text-black backdrop-blur-xl") +
        (path === "/" ? " -mb-[89px]" : "")
      }
    >
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-black focus:p-4 focus:text-white"
      >
        Skip to content
      </a>
      <div className={wrap + " flex h-22 items-center justify-between"}>
        <Link href="/">
          <Wordmark />
        </Link>
        <Links />
        <div className="flex items-center gap-2">
          {!booking && (
            <Button
              asChild
              className={
                "group gap-2 rounded-full px-4 py-3 sm:px-5 " +
                (transparent
                  ? "bg-white text-black hover:bg-neutral-200"
                  : "hover:bg-neutral-700")
              }
            >
              <Link href="/book">
                Book staff{" "}
                <ArrowUpRight
                  size={16}
                  className="hidden motion-safe:transition-transform motion-safe:duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:block"
                />
              </Link>
            </Button>
          )}
          <Modal
            title="Explore"
            trigger={
              <button aria-label="Menu" className="rounded-full p-2 lg:hidden">
                <Menu />
              </button>
            }
          >
            <Links mobile />
          </Modal>
        </div>
      </div>
    </header>
  );
}
export function Footer() {
  const path = usePathname();
  if (path === "/staff" || path.startsWith("/staff/")) return null;
  const booking = path === "/book";
  return (
    <footer className="bg-black bg-[url(/grain.png)] text-white">
      <div className={wrap + " py-14 md:py-20"}>
        <div className="flex flex-wrap items-center justify-between gap-8">
          <Link
            href="/"
            aria-label="Auréa Ushers home"
            className="text-[clamp(2.75rem,8vw,8rem)] font-extrabold leading-none tracking-[-.055em]"
          >
            Auréa Ushers
          </Link>
          <Link
            href={booking ? "/contact" : "/book"}
            className="inline-flex items-center gap-6 rounded-full bg-white px-6 py-4 text-sm font-bold text-black hover:bg-neutral-200"
          >
            {booking ? "Contact us" : "Book staff"} <span aria-hidden>↗</span>
          </Link>
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-8 border-t border-white/25 pt-7">
          <nav
            aria-label="Footer"
            className="flex flex-wrap gap-x-7 gap-y-4 text-sm"
          >
            {[...links.slice(1), ["/join", "Join our team"]].map(
              ([href, name]) => (
                <Link
                  className="underline-offset-4 hover:underline"
                  href={href}
                  key={href}
                >
                  {name}
                </Link>
              ),
            )}
          </nav>
          <small className="text-white/80">
            © {new Date().getFullYear()} Auréa Ushers · Lagos, Nigeria
          </small>
        </div>
      </div>
    </footer>
  );
}
