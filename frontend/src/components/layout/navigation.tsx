"use client";
import {
  motion,
  useReducedMotion,
  useScroll,
  useMotionValueEvent,
} from "framer-motion";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, Menu } from "lucide-react";
import { Dialog } from "radix-ui";
import { Stripes } from "@/components/shared/stripes";
import { services } from "@/data/services";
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
  const overlay = path === "/" || path === "/faq";
  const transparent = overlay && !raised;
  return (
    <header
      className={
        "sticky top-0 z-30 border-b motion-safe:transition-colors motion-safe:duration-500 " +
        (transparent
          ? "border-white/20 bg-linear-to-b from-black/70 to-black/10 text-white"
          : "border-black/10 bg-white/95 text-black backdrop-blur-xl") +
        (overlay ? " -mb-[89px]" : "")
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

const social = [
  ["GitHub", "https://github.com/BigOTF", "GH"],
  [
    "LinkedIn",
    "https://www.linkedin.com/in/olamide-olorunfemi-bb766b32a/",
    <svg
      key="linkedin"
      aria-hidden="true"
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <circle cx="4" cy="4" r="2.4" />
      <path d="M2 8h4v14H2zm7 0h4v2q1-2.4 4.3-2.4 5 0 5 6V22H18v-8q0-3-2.3-3Q13 11 13 14v8H9z" />
    </svg>,
  ],
  [
    "X",
    "https://x.com/Olamide957",
    <svg
      key="x"
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path
        d="M2 2h6l5.3 7L20 2h2l-7.8 8.3L23 22h-6L11 14l-7.5 8h-2l8.6-9.3zM5 3.5l12.8 17H20L7.2 3.5z"
        fillRule="evenodd"
      />
    </svg>,
  ],
  ["Portfolio", "https://olamide-portfolio-eight.vercel.app/", ""],
] as const;
const columns: [string, string[][]][] = [
  ["Services", services.map((s) => ["/services#" + s.id, s.name])],
  [
    "Agency",
    [
      ["/about", "About us"],
      ["/portfolio", "Event plans"],
      ["/join", "Join our team"],
    ],
  ],
  [
    "Get in touch",
    [
      ["/book", "Book staff"],
      ["/quote", "Manage booking"],
      ["/contact", "Contact us"],
      ["/faq", "FAQ"],
    ],
  ],
  [
    "Legal",
    [
      ["/privacy", "Privacy policy"],
      ["/terms", "Terms & conditions"],
    ],
  ],
];
export function Footer() {
  const reduced = useReducedMotion();
  const path = usePathname();
  if (path === "/staff" || path.startsWith("/staff/")) return null;
  return (
    <footer className="relative isolate overflow-hidden bg-neutral-950 bg-[url(/grain.png)] text-white">
      <Stripes className="-z-10 text-white/[.035]" />
      <div className={wrap + " pt-16 lg:pt-24"}>
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 pb-14 md:grid-cols-4 lg:grid-cols-[1.75fr_1.15fr_1fr_1fr_1.2fr]">
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <Link href="/" aria-label="Auréa Ushers home">
              <Wordmark />
            </Link>
            <p className="mt-5 max-w-60 text-sm leading-6 text-neutral-300">
              Event staffing and guest hospitality in Lagos, Nigeria.
            </p>
            <div className="mt-7 flex gap-3">
              {social.map(([name, href, icon]) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={"Olamide Olorunfemi on " + name}
                  title={name}
                  className="grid size-11 place-items-center rounded-full border border-white/20 font-bold text-neutral-200 transition-colors duration-500 hover:bg-white hover:text-black"
                >
                  {icon === "GH" ? (
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden
                      className="size-5 fill-current"
                    >
                      <path d="M12 .6a11.7 11.7 0 0 0-3.7 22.8c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.7-1.3-1.7-1.1-.8.1-.8.1-.8 1.2.1 1.9 1.3 1.9 1.3 1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.4-1.3-5.4-5.9 0-1.3.5-2.3 1.2-3.2-.1-.3-.5-1.5.2-3.2 0 0 1-.3 3.3 1.2a11 11 0 0 1 6 0c2.2-1.5 3.2-1.2 3.2-1.2.7 1.7.3 2.9.1 3.2.8.9 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.4 5.9.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A11.7 11.7 0 0 0 12 .6Z" />
                    </svg>
                  ) : (
                    <span aria-hidden="true">
                      {icon || <Globe size={17} />}
                    </span>
                  )}
                </a>
              ))}
            </div>
          </div>
          {columns.map(([name, items]) => (
            <nav aria-label={name} key={name}>
              <h2 className="mb-5 text-base font-bold">{name}</h2>
              <ul className="space-y-3">
                {items.map(([url, title]) => (
                  <li key={url}>
                    <Link
                      className="text-sm text-neutral-300 underline-offset-4 hover:text-white hover:underline"
                      href={url}
                    >
                      {title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="flex flex-wrap justify-between gap-3 border-t border-white/15 py-7 text-sm text-neutral-400">
          <small className="text-sm">
            © {new Date().getFullYear()} Auréa Ushers. All rights reserved.
          </small>
          <a
            href={social[3][1]}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white"
          >
            Built by Olamide Olorunfemi ↗
          </a>
        </div>
      </div>
      <div
        aria-hidden
        className="mt-5 -mb-[.12em] flex justify-center gap-[.18em] text-[15.25vw] leading-[.94] font-extrabold tracking-[-.07em] whitespace-nowrap text-white/[.085]"
      >
        {["Auréa", "Ushers"].map((word) => (
          <span key={word} className="flex select-none">
            {Array.from(word, (letter, index) => (
              <motion.span
                key={index}
                initial="rest"
                whileHover="lit"
                whileTap="lit"
                tabIndex={-1}
              >
                <motion.span
                  className="pointer-events-none block origin-bottom"
                  variants={{
                    rest: {
                      color: "rgba(255,255,255,0.085)",
                      y: "0%",
                      skewX: 0,
                    },
                    lit: {
                      color: "#fafafa",
                      y: reduced ? "0%" : "-5%",
                      skewX: reduced ? 0 : -7,
                    },
                  }}
                  transition={{
                    duration: reduced ? 0 : 0.55,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {letter}
                </motion.span>
              </motion.span>
            ))}
          </span>
        ))}
      </div>
    </footer>
  );
}
