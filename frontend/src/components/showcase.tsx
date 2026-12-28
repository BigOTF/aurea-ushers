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
import { ArrowUpRight, ArrowRight, Plus } from "lucide-react";
import { wrap } from "./brand";
import { services } from "@/lib/services";
const frames = [
  ["reception", "A guest at an evening reception", "object-[30%_center]"],
  ["stage", "Conference stage and seating", "object-center"],
  ["live", "A live event under stage lights", "object-center"],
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
          <div className="mt-9 flex flex-wrap items-center gap-6">
            <Link
              className="inline-flex items-center gap-5 rounded-md bg-white px-5 py-4 text-sm font-extrabold text-black hover:bg-neutral-200"
              href="/book"
            >
              Plan your event <ArrowUpRight size={18} />
            </Link>
            <Link
              href="#services"
              className="inline-flex items-center gap-2 text-sm font-semibold hover:underline"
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
                src={"/staff/" + src + ".webp"}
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
const offers = [services[1], services[3], services[2], services[0]];
export function Occasions() {
  const [active, set] = useState(0);
  const reduced = useReducedMotion();
  return (
    <section id="services" className={wrap + " scroll-mt-20 py-16 md:py-24"}>
      <div className="mb-12 flex flex-wrap items-end justify-between gap-5">
        <h2 className="text-4xl font-extrabold tracking-[-.05em] md:text-6xl">
          Staffing by event type
        </h2>
        <Link className="border-b pb-1 text-sm font-bold" href="/services">
          All services ↗
        </Link>
      </div>
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
        <div className="relative aspect-[5/4] overflow-hidden bg-neutral-100">
          <motion.div
            key={active}
            initial={{ clipPath: "inset(0 0 0 95%)" }}
            animate={{ clipPath: "inset(0 0 0 0)" }}
            transition={{ duration: reduced ? 0 : 0.55, ease }}
            className="absolute inset-0"
          >
            <Image
              fill
              sizes="(min-width:1024px) 45vw,100vw"
              className="object-cover grayscale"
              src={
                [
                  "/staff/stage.webp",
                  "/landing/gala.webp",
                  "/staff/live.webp",
                  "/landing/friends.webp",
                ][active]
              }
              alt={offers[active].name}
            />
          </motion.div>
        </div>
        <div>
          {offers.map(({ id, name, copy }, i) => (
            <div key={id} className="border-t border-neutral-300 last:border-b">
              <h3>
                <button
                  className="flex w-full items-center gap-5 py-6 text-left text-xl font-bold tracking-tight md:text-2xl"
                  onClick={() => set(i)}
                  aria-expanded={active === i}
                >
                  <span className="text-xs text-neutral-500">0{i + 1}</span>
                  {name}
                  <motion.span
                    animate={{ rotate: active === i ? 45 : 0 }}
                    className="ml-auto"
                  >
                    <Plus size={21} />
                  </motion.span>
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {active === i && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: "auto" }}
                    exit={{ height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="pb-7 pl-9">
                      <p className="leading-7 text-neutral-600">{copy}</p>
                      <Link
                        className="mt-5 inline-block border-b text-sm font-bold"
                        href={"/book?service=" + id}
                      >
                        Book this service
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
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
