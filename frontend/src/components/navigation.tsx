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
  return (
    <header
      className={
        landing
          ? "absolute inset-x-0 top-0 z-20 border-b border-white/25 text-ivory"
          : "border-b border-wine/15"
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
    </header>
  );
}
export function Footer() {
  return (
    <footer className="bg-ink py-14 text-ivory">
      <div className={wrap + " mb-12 grid gap-10 md:grid-cols-3"}>
        <div>
          <p className="mb-4 font-serif text-4xl text-gold italic">
            Grace in Every Detail.
          </p>
          <p className="text-sm leading-7">
            Event staffing and guest hospitality
            <br />
            Lagos, Nigeria
          </p>
        </div>
        <div className="flex flex-col items-start gap-3 text-sm">
          <p className="uppercase tracking-widest text-gold">Explore</p>
          {links.slice(1, 4).map(([url, name]) => (
            <Link key={url} href={url}>
              {name}
            </Link>
          ))}
        </div>
        <div>
          <p className="mb-4 text-xs uppercase tracking-widest text-gold">
            Hosting an event?
          </p>
          <Link className="border-b pb-1 font-serif text-3xl" href="/book">
            Start planning ↗
          </Link>
        </div>
      </div>
      <div
        className={
          wrap +
          " flex flex-wrap items-center justify-between gap-10 border-t border-white/20 pt-8"
        }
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
