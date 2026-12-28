"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { events } from "@/lib/events";
import { wrap, label } from "./brand";
import { Button } from "./ui/button";
import Image from "next/image";
import Link from "next/link";
function Controls({
  index,
  count,
  set,
  subject,
}: {
  index: number;
  count: number;
  set: (n: number) => void;
  subject: string;
}) {
  return (
    <div className="flex items-center gap-4">
      <span className="text-xs tabular-nums tracking-widest">
        0{index + 1} / 0{count}
      </span>
      {[ArrowLeft, ArrowRight].map((Icon, i) => (
        <motion.button
          key={i}
          whileTap={{ scale: 0.9 }}
          className="rounded-full border border-current/40 p-3 hover:bg-white/15"
          aria-label={(i ? "Next " : "Previous ") + subject}
          onClick={() => set((index + (i ? 1 : -1) + count) % count)}
        >
          <Icon size={18} />
        </motion.button>
      ))}
    </div>
  );
}
export function Hero() {
  const [index, set] = useState(0);
  const e = events[index];
  return (
    <section className="relative isolate flex min-h-[min(85svh,860px)] flex-col justify-end overflow-hidden bg-ink text-white">
      <AnimatePresence initial={false}>
        <motion.div
          key={e.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55 }}
          className="absolute inset-0 -z-20"
        >
          <Image
            src={"/" + e.id + ".webp"}
            alt={e.alt}
            fill
            preload
            sizes="100vw"
            className="object-cover object-[53%_35%]"
          />
        </motion.div>
      </AnimatePresence>
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/90 via-black/35 to-black/10 md:bg-linear-to-r md:from-black/85 md:via-black/40 md:to-black/10" />
      <div className={wrap + " pt-28 pb-8 md:pt-36"}>
        <p className={label + " flex items-center gap-4 text-gold"}>
          <span className="h-px w-10 bg-gold" />
          Ushering agency · Lagos
        </p>
        <h1 className="mt-6 font-serif text-[clamp(3.65rem,8.6vw,8.6rem)] leading-[.9] tracking-tight">
          Grace in
          <br />
          <em className="text-gold">Every Detail.</em>
        </h1>
        <p className="mt-7 max-w-md text-base leading-7 md:text-lg">
          Professional ushers for weddings, conferences and private celebrations
          across Lagos.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-6">
          <Button asChild className="bg-gold text-ink hover:bg-ivory">
            <Link href="/book">
              Plan your event <ArrowUpRight size={17} />
            </Link>
          </Button>
          <Link href="/portfolio" className="border-b pb-1 text-sm">
            View portfolio
          </Link>
        </div>
        <div className="mt-16 flex items-center justify-between gap-3 border-t border-white/35 pt-5 md:mt-24">
          <span
            aria-live="polite"
            className="font-serif text-xl italic md:text-2xl"
          >
            {e.name}
          </span>
          <Controls
            index={index}
            count={events.length}
            set={set}
            subject="photograph"
          />
        </div>
      </div>
    </section>
  );
}
const examples = [
  [
    "My grandmother was already seated with her sisters by the time I walked in. That’s the detail I remember most.",
    "Wedding reception",
  ],
  [
    "We had a queue of speakers and delegates arriving together. Nobody had to wonder which desk to go to.",
    "Conference",
  ],
  [
    "I usually spend the first hour of a party answering my phone. This time I was at the table with my friends.",
    "Private dinner",
  ],
];
export function Testimonials() {
  const [index, set] = useState(0);
  return (
    <section className="grid bg-wine text-ivory lg:grid-cols-[2fr_3fr]">
      <div className="relative min-h-60">
        <Image
          fill
          sizes="(min-width:1024px) 40vw,100vw"
          className="object-cover"
          src="/dance.webp"
          alt="Wedding guests on the dance floor"
        />
      </div>
      <div className="flex max-w-3xl flex-col items-start px-6 py-14 md:p-20">
        <p className={label + " text-gold"}>What our clients say</p>
        <p className="mt-3 text-sm text-ivory/80">
          Sample testimonials for this portfolio demo
        </p>
        <div aria-live="polite">
          <motion.figure
            key={index}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="my-9"
          >
            <blockquote className="font-serif text-3xl leading-tight italic md:text-4xl">
              “{examples[index][0]}”
            </blockquote>
            <figcaption className="mt-6 text-sm text-gold">
              — {examples[index][1]}
            </figcaption>
          </motion.figure>
        </div>
        <Controls
          index={index}
          count={examples.length}
          set={set}
          subject="testimonial"
        />
      </div>
    </section>
  );
}
