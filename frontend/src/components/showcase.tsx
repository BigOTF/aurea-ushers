"use client";
import Image from "next/image";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useInView,
} from "framer-motion";
import { ArrowUpRight, ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { wrap } from "./brand";
import { services } from "@/lib/services";
const frames = [
  [
    "celebration",
    "Newlyweds in ivory and gold traditional attire",
    "Weddings",
    "object-[53%_14%]",
  ],
  [
    "forum",
    "Conference guests listening to a speaker",
    "Conferences",
    "object-center",
  ],
  [
    "gala",
    "Guests in Nigerian formalwear at an evening event",
    "Private events",
    "object-[54%_35%]",
  ],
];
const ease = [0.22, 1, 0.36, 1] as const;
export function Hero() {
  const [slide, set] = useState(0);
  const [paused, pause] = useState(false);
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const visible = useInView(ref);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 150, damping: 28 });
  const { scrollYProgress: heroProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(heroProgress, [0, 1], ["0%", "14%"]);
  useEffect(() => {
    if (!visible || paused || reduced) return;
    const timer = setInterval(() => {
      if (!document.hidden) set((s) => (s + 1) % frames.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [visible, paused, reduced]);
  const [src, alt, caption, crop] = frames[slide];
  function move(delta: number) {
    pause(true);
    set((slide + delta + frames.length) % frames.length);
  }
  return (
    <section
      id="welcome"
      ref={ref}
      className="relative isolate flex min-h-[max(700px,95svh)] flex-col justify-end overflow-hidden bg-[#250e13] text-ivory md:min-h-[max(720px,94svh)]"
    >
      <motion.div
        aria-hidden
        className="fixed inset-x-0 top-0 z-40 h-[3px] origin-left bg-gold"
        style={{ scaleX: reduced ? scrollYProgress : progress }}
      />
      <motion.div
        style={{ y: reduced ? 0 : y }}
        className="absolute inset-0 -z-20 lg:left-[16%]"
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={src}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 1 }}
          >
            <Image
              src={"/landing/" + src + ".webp"}
              fill
              preload
              sizes="100vw"
              alt={alt}
              className={"object-cover " + crop}
            />
          </motion.div>
        </AnimatePresence>
      </motion.div>
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-black/70 via-transparent to-black/60" />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-[#250e13] via-[#250e13]/55 to-transparent lg:bg-linear-to-r lg:from-[#250e13] lg:from-16% lg:via-[#250e13]/60 lg:via-42% lg:to-transparent lg:to-75%" />
      <div className={wrap + " my-auto pt-48 pb-12 lg:pt-36"}>
        <motion.div
          initial={{ y: 20 }}
          animate={{ y: 0 }}
          transition={{ duration: 1, ease }}
        >
          <p className="flex items-center gap-4 text-xs font-semibold tracking-[.17em] text-gold uppercase">
            <span className="h-px w-8 bg-gold" />
            Event ushers in Lagos
          </p>
          <h1 className="my-7 font-serif text-[clamp(3.6rem,7.5vw,6.7rem)] leading-[.91] tracking-tight">
            Grace in
            <br />
            <em className="text-gold">Every Detail.</em>
          </h1>
          <p className="max-w-[26rem] text-base leading-7 text-pretty md:text-lg">
            We welcome guests, guide arrivals and manage seating for weddings,
            conferences and private parties across Lagos.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-6">
            <Link
              className="inline-flex items-center gap-4 rounded-full bg-gold px-5 py-4 text-sm font-bold text-wine transition-colors hover:bg-ivory md:px-7"
              href="/book"
            >
              Plan your event <ArrowUpRight size={16} />
            </Link>
            <Link
              href="/portfolio"
              className="border-b border-gold pb-1 text-sm"
            >
              View portfolio
            </Link>
          </div>
        </motion.div>
      </div>
      <div className={wrap + " flex items-center justify-between pb-7"}>
        <div className="flex items-center gap-3 text-xs tabular-nums">
          <span>0{slide + 1}</span>
          <span className="flex gap-1">
            {frames.map(([id], i) => (
              <span
                key={id}
                className={
                  "h-px w-4 md:w-12 " +
                  (i === slide ? "bg-gold" : "bg-white/40")
                }
              />
            ))}
          </span>
          <span className="hidden sm:block">03</span>
          <span className="ml-3 hidden text-base sm:block">{caption}</span>
        </div>
        <div className="flex gap-2">
          {!reduced && (
            <button
              aria-label={paused ? "Play slideshow" : "Pause slideshow"}
              onClick={() => pause(!paused)}
              className="p-3"
            >
              {paused ? <Play size={16} /> : <Pause size={16} />}
            </button>
          )}
          {[ArrowLeft, ArrowRight].map((Icon, i) => (
            <motion.button
              key={i}
              whileTap={{ scale: 0.93 }}
              aria-label={i ? "Next photograph" : "Previous photograph"}
              className="rounded-full border border-white/50 p-3 hover:bg-white/15"
              onClick={() => move(i ? 1 : -1)}
            >
              <Icon size={18} />
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
export function Occasions() {
  const [active, set] = useState(0);
  const reduced = useReducedMotion();
  const s = services[active];
  return (
    <section className="bg-wine py-16 text-ivory lg:py-24">
      <div
        className={wrap + " grid items-center gap-10 lg:grid-cols-2 lg:gap-20"}
      >
        <div>
          <h2 className="mb-10 font-serif text-5xl md:text-6xl">
            Who’s on <em className="text-gold">your list?</em>
          </h2>
          {services.map(({ id, name, copy }, i) => (
            <div key={id} className="border-t border-gold/30">
              <h3>
                <button
                  className="flex w-full items-center gap-5 py-5 text-left font-serif text-2xl md:text-3xl"
                  onClick={() => set(i)}
                  aria-expanded={active === i}
                  aria-disabled={active === i}
                >
                  <span className="font-sans text-xs text-gold">0{i + 1}</span>
                  {name}
                  <motion.span
                    animate={{ rotate: active === i ? 45 : 0 }}
                    className="ml-auto"
                  >
                    <ArrowUpRight size={20} />
                  </motion.span>
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {i === active && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: "auto" }}
                    exit={{ height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="pb-7 pl-9 leading-7">
                      <p>{copy}</p>
                      <Link
                        className="mt-5 inline-block border-b text-sm text-gold"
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
        <div className="relative aspect-[5/4] overflow-hidden lg:aspect-[4/5]">
          <motion.div
            key={s.id}
            initial={{ clipPath: "inset(0 0 0 90%)" }}
            animate={{ clipPath: "inset(0 0 0 0)" }}
            transition={{ duration: reduced ? 0 : 0.65, ease }}
            className="absolute inset-0"
          >
            <Image
              fill
              src={
                "/landing/" +
                ["friends", "forum", "supper", "gala"][active] +
                ".webp"
              }
              alt={s.name}
              sizes="(min-width:1024px) 45vw,100vw"
              className="object-cover"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
export function Arrival({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ y: 34 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.9, ease }}
    >
      {children}
    </motion.div>
  );
}
