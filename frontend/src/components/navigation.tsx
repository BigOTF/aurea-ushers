"use client";
import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Dialog } from "radix-ui";
import { Modal } from "./ui/modal";
import { Button } from "./ui/button";
import { wrap, Wordmark } from "./brand";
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
        mobile ? "flex flex-col text-ink" : "hidden items-center gap-8 lg:flex"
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
            className="py-3 text-sm font-semibold decoration-current underline-offset-8 hover:underline aria-[current=page]:underline"
          >
            {text}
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
  const landing = usePathname() === "/";
  const { scrollY } = useScroll();
  const backgroundColor = useTransform(
    scrollY,
    [0, 72],
    ["rgba(45,14,22,0)", "rgba(45,14,22,0.98)"],
  );
  return (
    <motion.header
      style={landing ? { backgroundColor } : undefined}
      className={
        landing
          ? "sticky top-0 z-30 -mb-22 border-b border-white/25 text-ivory"
          : "sticky top-0 z-30 border-b border-wine/15 bg-ivory"
      }
    >
      <a href="#content" className="sr-only focus:not-sr-only">
        Skip to content
      </a>
      <div className={wrap + " flex h-22 items-center justify-between"}>
        <Link href="/">
          <Wordmark />
        </Link>
        <Links />
        <div className="flex items-center gap-2">
          <Button
            asChild
            className={
              landing
                ? "rounded-full border border-ivory/70 bg-transparent px-6 py-3 hover:bg-ivory hover:text-wine"
                : "px-4 py-3"
            }
          >
            <Link href="/book">Book us</Link>
          </Button>
          <Modal
            title="Explore"
            trigger={
              <button aria-label="Menu" className="p-2 lg:hidden">
                <Menu />
              </button>
            }
          >
            <Links mobile />
          </Modal>
        </div>
      </div>
    </motion.header>
  );
}
export function Footer() {
  return (
    <footer className="bg-wine text-ivory">
      <div className={wrap + " py-12 md:py-16"}>
        <div className="flex flex-wrap items-center justify-between gap-8">
          <Link
            href="/"
            aria-label="Auréa Ushers home"
            className="font-serif text-6xl tracking-tight md:text-7xl"
          >
            Auréa <em className="text-gold">Ushers</em>
          </Link>
          <Link
            href="/book"
            className="inline-flex items-center gap-6 rounded-full bg-gold px-6 py-4 text-sm font-bold text-wine hover:bg-ivory"
          >
            Book our team <span aria-hidden>↗</span>
          </Link>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-8 border-t border-ivory/25 pt-7">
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
          <small className="text-ivory/80">
            © Auréa Ushers · Lagos, Nigeria
          </small>
        </div>
      </div>
    </footer>
  );
}
