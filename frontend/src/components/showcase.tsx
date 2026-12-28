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
import { wrap } from "./brand";
import { services } from "@/lib/services";
const frames = [
  ["/nigeria/show.webp", "Clout Talk Concert stage in Lagos", "object-center"],
  [
    "/nigeria/anambra.webp",
    "Wedding reception seating and aisle in Anambra",
    "object-[center_65%]",
  ],
  ["/nigeria/abuja.webp", "Concert crowd in Abuja", "object-center"],
  [
    "/venue.webp",
    "Wedding chairs arranged around a floral reception table",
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
          wrap + " flex items-center lg:min-h-[clamp(580px,77svh,800px)]"
        }
      >
        <motion.div
          className="relative z-10 py-14 sm:py-20 lg:w-[54%]"
          initial={{ y: 18 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.8, ease }}
        >
          <p className="mb-6 flex items-center gap-3 text-xs font-bold uppercase tracking-[.16em] text-neutral-300">
            <span className="block h-px w-9 bg-white" />
            Event staffing agency
          </p>
          <h1 className="text-[clamp(3rem,12vw,6rem)] font-extrabold leading-[1.02] tracking-[-.065em] lg:text-[clamp(4rem,6.7vw,6rem)]">
            Event ushers
            <br />
            in Lagos.
          </h1>
          <p className="mt-7 max-w-md text-base leading-7 text-pretty text-neutral-200 sm:text-lg">
            From check-in to the last guest’s departure, our team handles
            registration, seating and VIP access for your event.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              className="inline-flex items-center gap-2 rounded-md bg-white px-3 sm:px-5 py-4 text-sm font-extrabold text-black hover:bg-neutral-200"
              href="/book"
            >
              Plan your event <ArrowUpRight size={18} />
            </Link>
            <Link
              href="#services"
              className="inline-flex items-center gap-2 rounded-md border border-white px-3 py-[15px] text-sm font-bold hover:bg-white hover:text-black sm:px-5"
            >
              Our services <ArrowRight size={16} />
            </Link>
          </div>
        </motion.div>
      </div>
      <div className="relative aspect-[1.4] overflow-hidden lg:absolute lg:inset-y-0 lg:right-0 lg:w-[48%] lg:aspect-auto">
        <motion.div style={{ y: reduced ? 0 : y }} className="absolute inset-0">
          <AnimatePresence initial={false}>
            <motion.div
              key={src}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.85 }}
              className="absolute inset-0"
            >
              <Image
                fill
                preload
                sizes="(min-width:1024px) 48vw,100vw"
                src={src}
                alt={alt}
                className={"object-cover grayscale " + crop}
              />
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
function ServiceCard({ index }: { index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 200px"],
  });
  const scale = useTransform(scrollYProgress, [0, 0.8, 1], [0.94, 1, 1]);
  const { service, image, alt, tasks } = offers[index];
  const dark = index % 2 === 0;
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
        className="h-px scroll-mt-[200px] md:scroll-mt-[164px]"
        aria-hidden="true"
      />
      <article
        id={"staff-" + service.id}
        ref={cardRef}
        style={{
          top: "min(var(--pin), calc(100svh - " + (height + 10) + "px))",
        }}
        className="sticky mb-8 last:mb-0 [--pin:200px] md:[--pin:164px]"
      >
        <motion.div
          style={{ scale: reduced ? 1 : scale }}
          className={
            "grid overflow-hidden rounded-2xl border border-black/10 shadow-[0_-10px_28px_rgba(0,0,0,0.1)] md:grid-cols-2 " +
            (dark
              ? "bg-black bg-[url(/grain.png)] text-white"
              : "bg-neutral-100 text-black")
          }
        >
          <div className="relative h-[clamp(110px,18svh,160px)] md:h-auto md:min-h-[min(53svh,540px)]">
            <Image
              src={"/nigeria/" + image + ".webp"}
              fill
              className="object-cover grayscale"
              alt={alt}
              sizes="(min-width:768px) 45vw,100vw"
            />
          </div>
          <div className="flex flex-col items-start justify-center p-6 md:p-8 lg:p-12 [@media(max-height:700px)]:p-5">
            <span className="mb-3 text-xs font-bold tracking-widest opacity-70">
              0{index + 1} / 04
            </span>
            <h3 className="text-3xl font-extrabold tracking-tight lg:text-[clamp(2rem,5svh,3rem)]">
              {service.name}
            </h3>
            <p className="my-4 max-w-md text-sm leading-6 opacity-90 lg:text-base lg:leading-7">
              {service.copy}
            </p>
            <ul className="mb-7 flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold">
              {tasks.map((t) => (
                <li className="inline-flex items-center gap-1" key={t}>
                  <Check size={14} />
                  {t}
                </li>
              ))}
            </ul>
            <Link
              href={"/book?service=" + service.id}
              aria-label={"Book " + service.name}
              className={
                "inline-flex items-center gap-5 rounded-md px-5 py-3 text-sm font-bold hover:opacity-80 " +
                (dark ? "bg-white text-black" : "bg-black text-white")
              }
            >
              Book this service <ArrowUpRight size={16} />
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
    <section
      id="services"
      className={wrap + " scroll-mt-22 pt-14 pb-20 md:pt-20"}
    >
      <div className="flex flex-wrap items-center justify-between gap-5">
        <h2 className="text-4xl font-extrabold tracking-[-.05em] md:text-6xl">
          Staffing by event type
        </h2>
        <Link
          className="inline-flex items-center gap-5 rounded-md bg-black px-5 py-3 text-sm font-bold text-white hover:bg-neutral-700"
          href="/services"
        >
          All services <ArrowUpRight size={17} />
        </Link>
      </div>
      <div
        ref={nav}
        role="group"
        aria-label="Event types"
        className="sticky top-[88px] z-10 mb-3 grid grid-cols-2 gap-x-2 bg-white py-2 md:flex md:justify-center md:gap-7 md:py-3"
      >
        {offers.map(({ service }, i) => (
          <button
            key={service.id}
            aria-pressed={active === i}
            aria-controls={"staff-" + service.id}
            className="flex min-h-11 items-center gap-2 text-left text-xs font-semibold text-neutral-600 aria-pressed:font-extrabold aria-pressed:text-black sm:text-sm"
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
              className="size-3 shrink-0 rounded-full border border-neutral-500"
            />
            {service.name}
          </button>
        ))}
      </div>
      {offers.map(({ service }, index) => (
        <ServiceCard key={service.id} index={index} />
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
