"use client";
import { useRef, useState, useEffect } from "react";
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { Pause, Play, Quote } from "lucide-react";
import Image from "next/image";
import { wrap } from "@/components/layout/brand";
const stories = [
  [
    "tomi",
    "Tomi A.",
    "Product launch",
    "Our guest list changed on the morning of the launch. The team updated the desk copy and made sure our partners had somewhere to sit.",
  ],
  [
    "chidi",
    "Chidi O.",
    "Conference organiser",
    "Our speakers and delegates arrived on the same bus. The ushers split the queue at the door and got everyone to the right desk before the first session.",
  ],
  [
    "funmi",
    "Funmi K.",
    "Awards dinner",
    "The ushers knew which tables the nominees were sitting at. When it was time for the group photo, everyone was ready by the stage.",
  ],
  [
    "",
    "Bola E.",
    "Live show",
    "When the gates opened, there was already a queue around the corner. The ushers walked down the line to help people find the right entrance.",
  ],
  [
    "",
    "Tunde K.",
    "Company dinner",
    "We needed to move two tables just before dinner. The team updated the seating list and showed our guests to the right tables.",
  ],
  [
    "",
    "Ada N.",
    "Exhibition",
    "The team learnt the floor plan during setup. By the time we opened, they could direct visitors straight to each exhibitor.",
  ],
];

export function Reviews() {
  const reduced = useReducedMotion();
  const [paused, pause] = useState(false);
  const [hover, setHover] = useState(false);
  const lane = useRef<HTMLDivElement>(null);
  const visible = useInView(lane, { margin: "100px" });
  const x = useMotionValue(0);
  const length = useRef(0);
  const dragging = useRef(false);
  useEffect(() => {
    const node = lane.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      length.current = entry.contentRect.width / 2;
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  function shift(delta: number) {
    const width = length.current;
    if (width) x.set(((((x.get() + delta) % width) + width) % width) - width);
  }
  useAnimationFrame((_, delta) => {
    if (!visible || reduced || hover || paused || dragging.current) return;
    shift(-Math.min(delta, 64) * 0.036);
  });
  return (
    <section className="overflow-hidden bg-[#f4f4f2] py-16 lg:py-24">
      <div className={wrap + " mb-7 flex items-center justify-between gap-4"}>
        <h2 className="text-[clamp(1.65rem,8vw,3.75rem)] font-extrabold tracking-tight">
          What clients say
        </h2>
        {!reduced && (
          <button
            className="grid size-12 shrink-0 place-items-center rounded-full border border-neutral-300 transition-colors hover:bg-black hover:text-white"
            aria-label={paused ? "Play reviews" : "Pause reviews"}
            onClick={() => pause(!paused)}
          >
            {paused ? <Play size={17} /> : <Pause size={17} />}
          </button>
        )}
      </div>
      <motion.div
        ref={lane}
        onPanStart={
          reduced
            ? undefined
            : () => {
                dragging.current = true;
              }
        }
        onPanEnd={() => {
          dragging.current = false;
        }}
        onPan={reduced ? undefined : (_, info) => shift(info.delta.x)}
        style={{ x: reduced ? 0 : x }}
        onHoverStart={() => setHover(true)}
        onHoverEnd={() => setHover(false)}
        className={
          reduced
            ? wrap + " grid gap-5 md:grid-cols-2 lg:grid-cols-3"
            : "flex w-max touch-pan-y py-6 select-none"
        }
      >
        {(reduced ? [0] : [0, 1]).map((copy) => (
          <div
            key={copy}
            aria-hidden={copy === 1}
            className={
              reduced
                ? "contents"
                : "flex min-w-[100vw] items-start justify-around gap-6 pl-6 sm:gap-7 sm:pl-7"
            }
          >
            {stories.map(([portrait, name, role, quote], index) => (
              <motion.figure
                key={name}
                whileHover={reduced ? undefined : { y: -8 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className={
                  "flex flex-col rounded-[1.5rem] p-6 shadow-[0_9px_25px_-16px_rgba(0,0,0,.24)] sm:p-8 " +
                  (index % 3 === 1
                    ? "bg-neutral-950 bg-[url(/grain.png)] text-white "
                    : "bg-white text-black ") +
                  (reduced
                    ? ""
                    : "w-[min(82vw,25rem)] even:mt-10 sm:even:mt-16")
                }
              >
                <figcaption className="flex items-center gap-3">
                  {portrait ? (
                    <Image
                      width={48}
                      height={48}
                      className="size-12 rounded-full object-cover grayscale"
                      src={"/nigeria/" + portrait + ".webp"}
                      alt=""
                    />
                  ) : (
                    <span
                      aria-hidden
                      className="grid size-12 place-items-center rounded-full bg-neutral-200 font-bold text-neutral-900"
                    >
                      {name[0] + name.split(" ")[1][0]}
                    </span>
                  )}
                  <span>
                    <strong>{name}</strong>
                    <span className="mt-0.5 block text-sm opacity-75">
                      {role}
                    </span>
                  </span>
                  <Quote
                    aria-hidden
                    className="ml-auto size-8 shrink-0 rotate-180 fill-current"
                    strokeWidth={0}
                  />
                </figcaption>
                <blockquote className="mt-6 border-t border-current/15 pt-5 text-[1.015rem] leading-[1.75] text-pretty">
                  {quote}
                </blockquote>
              </motion.figure>
            ))}
          </div>
        ))}
      </motion.div>
      <details className={wrap + " mt-3 text-xs text-neutral-600"}>
        <summary className="w-fit cursor-pointer">About these reviews</summary>
        <p className="mt-2">
          These reviews and portraits illustrate the portfolio demo.
        </p>
      </details>
    </section>
  );
}
