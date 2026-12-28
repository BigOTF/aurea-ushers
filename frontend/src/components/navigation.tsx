"use client";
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
  ["/contact", "Contact"],
];
function Links({ mobile = false }) {
  const path = usePathname();
  return (
    <nav
      aria-label="Main"
      className={mobile ? "flex flex-col" : "hidden items-center gap-8 lg:flex"}
    >
      {links.map(([href, text]) => {
        const link = (
          <Link
            key={href}
            href={href}
            aria-current={
              path === href || path.startsWith(href + "/") ? "page" : undefined
            }
            className="py-3 text-sm font-semibold decoration-wine underline-offset-8 hover:underline aria-[current=page]:underline"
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
  return (
    <header>
      <a href="#content" className="sr-only focus:not-sr-only">
        Skip to content
      </a>
      <div className={wrap + " flex h-22 items-center justify-between"}>
        <Link href="/">
          <Wordmark />
        </Link>
        <Links />
        <div className="flex items-center gap-2">
          <Button asChild className="px-4 py-3">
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
    </header>
  );
}
export function Footer() {
  return (
    <footer className="bg-ink py-14 text-ivory">
      <div
        className={wrap + " flex flex-wrap items-center justify-between gap-10"}
      >
        <Link href="/">
          <Wordmark />
        </Link>
        <nav aria-label="Footer" className="flex flex-wrap gap-6 text-sm">
          <Link href="/faq">FAQ</Link>
          <Link href="/join">Join our team</Link>
          <Link href="/contact">Contact</Link>
        </nav>
        <small>© Auréa Ushers</small>
      </div>
    </footer>
  );
}
