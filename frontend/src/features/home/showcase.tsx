"use client";
import Image from "next/image";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useScroll,
  useTransform,
  useInView,
} from "framer-motion";
import { ArrowUpRight, ArrowRight, Check } from "lucide-react";
import { wrap } from "@/components/layout/brand";
import { Stripes } from "@/components/shared/stripes";
import { services } from "@/data/services";
const frames = [
  ["/nigeria/show.webp", "Clout Talk Concert stage in Lagos", "object-center"],
  [
    "/nigeria/anambra.webp",
    "Wedding reception seating and aisle in Anambra",
    "object-[center_65%]",
  ],
  ["/nigeria/abuja.webp", "Concert crowd in Abuja", "object-center"],
  [
    "/staff/crowd.webp",
    "Guests at a Nigerian tech event",
    "object-[center_70%]",
  ],
];
const ease = [0.22, 1, 0.36, 1] as const;
export function Hero() {
  const [slide, set] = useState(0);
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const visible = useInView(ref);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "10%"]);
  useEffect(() => {
    if (!visible || reduced) return;
    const timer = setInterval(() => {
      if (!document.hidden) set((s) => (s + 1) % frames.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [visible, reduced]);
  const [src, alt, crop] = frames[slide];
  return (
    <section
      id="welcome"
      ref={ref}
      className="relative isolate overflow-hidden bg-black bg-[url(/grain.png)] text-white"
    >
      <div
        className={
          wrap + " flex min-h-[clamp(630px,89svh,960px)] items-center pt-22"
        }
      >
        <motion.div
          className="relative z-10 w-full pt-24 pb-14 sm:pt-16 sm:pb-20"
          initial={{ y: 18 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.8, ease }}
        >
          <div className="mb-6 flex items-center gap-3 text-xs font-bold tracking-[.14em] uppercase">
            <span className="h-px w-10 bg-white" />
            Guest services &amp; hospitality
          </div>
          <h1 className="text-[clamp(2.7rem,12.3vw,7rem)] font-extrabold leading-[1.02] tracking-[-.052em] lg:text-[clamp(5rem,7.85vw,8rem)]">
            <span className="block overflow-hidden pb-[.07em]">
              <motion.span
                className="block"
                initial={reduced ? false : { y: "32%" }}
                animate={{ y: 0 }}
                transition={{ duration: 1, ease }}
              >
                Event ushers
              </motion.span>
            </span>
            <span className="relative -mt-[.08em] block w-fit">
              in Lagos.
              <motion.svg
                aria-hidden
                viewBox="0 0 295 21"
                preserveAspectRatio="none"
                className="absolute top-[109%] right-[1%] h-[.16em] w-[72%] overflow-visible"
              >
                <motion.path
                  d="M2 17C65 5 199 -2 292 8C232 5 186 9 154 14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  initial={{ pathLength: reduced ? 1 : 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.25, delay: 0.5, ease }}
                />
              </motion.svg>
            </span>
          </h1>
          <p className="mt-10 max-w-[26rem] lg:mt-12 text-base leading-7 text-pretty text-neutral-200 sm:text-lg">
            From the first guest at check-in to the last encore, our ushers
            handle arrivals, seating and VIP access.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3 max-[365px]:[&_a]:px-3 max-[365px]:[&_a]:text-xs">
            <Link
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 sm:px-6 py-4 text-sm font-extrabold text-black hover:bg-neutral-200"
              href="/book"
            >
              Plan your event <ArrowUpRight size={18} />
            </Link>
            <Link
              href="#services"
              className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-black/35 backdrop-blur-sm px-4 py-[15px] text-sm font-bold hover:bg-white hover:text-black sm:px-5"
            >
              Our services <ArrowRight size={16} />
            </Link>
          </div>
          <Link
            href="/quote"
            className="mt-6 inline-flex items-center gap-2 border-b border-white/60 pb-1 text-sm font-semibold hover:border-white"
          >
            Reschedule an event <ArrowUpRight size={16} />
          </Link>
        </motion.div>
      </div>
      <div className="absolute inset-0 -z-10 overflow-hidden after:absolute after:inset-0 after:bg-linear-to-r after:from-black/90 after:via-black/45 after:to-black/10 max-sm:after:bg-linear-to-t max-sm:after:from-black max-sm:after:via-black/60 max-sm:after:to-black/25">
        <motion.div
          style={{ y: reduced ? 0 : y }}
          className="absolute inset-x-0 -top-[12%] bottom-0"
        >
          <AnimatePresence initial={false}>
            <motion.div
              key={src}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 1.3 }}
              className="absolute inset-0"
            >
              <motion.div
                className="absolute inset-0 lg:left-[23%] lg:[mask-image:linear-gradient(to_right,transparent,black_30%)]"
                animate={reduced ? undefined : { scale: [1, 1.09] }}
                transition={{ duration: 9, ease: "linear" }}
              >
                <Image
                  fill
                  preload
                  sizes="100vw"
                  src={src}
                  alt={alt}
                  className={"object-cover grayscale " + crop}
                />
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
const offers = [
  {
    service: services[1],
    image: "forum",
    alt: "A project team meeting around a conference table",
    tasks: ["Delegate registration", "Badge collection", "Breakout rooms"],
  },
  {
    service: services[3],
    image: "show",
    alt: "Clout Talk Concert stage in Lagos",
    tasks: ["Guest list checks", "Reserved entrances", "Artist escorts"],
  },
  {
    service: services[2],
    image: "abuja",
    alt: "Confetti falling over the audience at an Abuja concert",
    tasks: ["Invitations", "Table assignments", "Guest departures"],
  },
  {
    service: services[0],
    image: "anambra",
    alt: "Seating along the aisle at a wedding reception in Anambra",
    tasks: ["Family arrivals", "Seating plans", "Reception handover"],
  },
];
function ServiceCard({ index, active }: { index: number; active: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 200px"],
  });
  const scale = useTransform(scrollYProgress, [0, 0.8, 1], [0.94, 1, 1]);
  const { service, image, alt, tasks } = offers[index];
  const dark = index % 2 === 0;
  const depth = Math.max(0, active - index);
  const cardRef = useRef<HTMLElement>(null);
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const observer = new ResizeObserver(() => setHeight(card.offsetHeight));
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div
        ref={ref}
        id={"jump-" + service.id}
        className="h-px scroll-mt-[112px] md:scroll-mt-[76px]"
        aria-hidden="true"
      />
      <article
        id={"staff-" + service.id}
        ref={cardRef}
        style={{
          top:
            "min(calc(var(--pin) + " +
            index +
            " * min(1.5svh,14px)), calc(100svh - " +
            (height + 10) +
            "px))",
        }}
        className="sticky mb-8 last:mb-0 [--pin:200px] md:[--pin:164px]"
      >
        <motion.div
          style={{ scale: reduced ? 1 : scale, transformOrigin: "top center" }}
          animate={{ scaleX: 1 - depth * 0.04 }}
          transition={{ duration: 0.6, ease }}
          className={
            "relative isolate grid overflow-hidden rounded-[1.75rem] border border-black/10 shadow-[0_-10px_28px_rgba(0,0,0,0.1)] md:grid-cols-2 " +
            (dark
              ? "bg-black bg-[url(/grain.png)] text-white"
              : "bg-neutral-100 text-black")
          }
        >
          <div className="relative h-[clamp(200px,30svh,320px)] md:h-auto md:min-h-[clamp(590px,78svh,850px)]">
            <Image
              src={"/nigeria/" + image + ".webp"}
              fill
              className="object-cover grayscale"
              alt={alt}
              sizes="(min-width:768px) 45vw,100vw"
            />
          </div>
          <div className="relative isolate flex flex-col items-start justify-center p-6 md:p-8 lg:px-[4vw] lg:py-12">
            <Stripes className="-z-10 opacity-[.07]" />
            <h3 className="text-[clamp(2.6rem,5.6vw,6.25rem)] leading-[.95] font-extrabold tracking-[-.06em] text-balance">
              {service.name}
            </h3>
            <p className="my-6 max-w-lg text-base leading-7 opacity-90 lg:text-xl lg:leading-8">
              {service.copy}
            </p>
            <ul className="mb-8 grid gap-3 text-sm font-bold lg:text-base">
              {tasks.map((t) => (
                <li className="inline-flex items-center gap-3" key={t}>
                  <Check size={19} />
                  {t}
                </li>
              ))}
            </ul>
            <Link
              href={"/book?service=" + service.id}
              aria-label={"Book " + service.name}
              className={
                "inline-flex items-center gap-5 rounded-full px-7 py-4 text-base font-bold hover:opacity-80 " +
                (dark ? "bg-white text-black" : "bg-black text-white")
              }
            >
              Book {service.name} <ArrowUpRight size={16} />
            </Link>
          </div>
        </motion.div>
      </article>
    </>
  );
}
export function Occasions() {
  const [active, set] = useState(0);
  const reduced = useReducedMotion();
  const nav = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const bar = nav.current;
    if (!bar) return;
    const cards = Array.from(
      bar.parentElement!.querySelectorAll<HTMLElement>("article"),
    );
    // Select the topmost card covering the middle of the visible stack.
    function update() {
      const top = bar!.getBoundingClientRect().bottom;
      const bounds = cards.map((card) => card.getBoundingClientRect());
      let current = 0;
      for (let i = 1; i < bounds.length; i++) {
        const bottom = Math.min(window.innerHeight, bounds[i - 1].bottom);
        if (bounds[i].top <= top + Math.max(0, bottom - top) / 2) current = i;
      }
      set(current);
    }
    const observer = new ResizeObserver(update);
    for (const el of [bar, ...cards]) observer.observe(el);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <section id="services" className={wrap + " pt-14 pb-20 md:pt-24"}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-5">
        <h2 className="text-4xl font-extrabold tracking-[-.04em] md:text-6xl">
          Staffing by event type
        </h2>
        <Link
          className="inline-flex items-center gap-5 rounded-full bg-black px-5 py-3 text-sm font-bold text-white hover:bg-neutral-700"
          href="/services"
        >
          All services <ArrowUpRight size={17} />
        </Link>
      </div>
      <div
        ref={nav}
        role="group"
        aria-label="Event types"
        className="sticky top-[88px] z-10 mb-3 grid grid-cols-2 gap-x-2 bg-white py-2 md:flex md:justify-center md:gap-5 lg:gap-10 md:py-3"
      >
        {offers.map(({ service }, i) => (
          <button
            key={service.id}
            aria-pressed={active === i}
            aria-controls={"staff-" + service.id}
            className="flex min-h-11 items-center gap-2 text-left text-[.82rem] font-bold text-neutral-600 hover:text-black aria-pressed:font-extrabold aria-pressed:text-black sm:text-base lg:text-lg xl:text-xl"
            onClick={() =>
              document
                .getElementById("jump-" + service.id)
                ?.scrollIntoView({ behavior: reduced ? "instant" : "smooth" })
            }
          >
            <motion.span
              animate={{
                backgroundColor: i === active ? "#111" : "#fff",
                scale: i === active ? 1 : 0.85,
              }}
              className="size-3 shrink-0 rounded-full border border-neutral-500 lg:size-4"
            />
            {service.name}
          </button>
        ))}
      </div>
      {offers.map(({ service }, index) => (
        <ServiceCard key={service.id} index={index} active={active} />
      ))}
    </section>
  );
}
export function Arrival({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ y: 30 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.8, ease }}
    >
      {children}
    </motion.div>
  );
}
