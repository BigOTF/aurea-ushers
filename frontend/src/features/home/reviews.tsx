"use client";
import { useRef, useState, useEffect } from "react";
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { Quote } from "lucide-react";
import Image from "next/image";
import { wrap } from "@/components/layout/brand";
const stories = [
  [
    "staff/desk",
    "Product launch",
    "Guest registration",
    "Our guest list keeps changing right up to the launch. Can one person handle last-minute additions while the other ushers check in our guests and show the press where to set up?",
  ],
  [
    "staff/stage",
    "Conference",
    "Speaker arrivals",
    "We have two sessions running at the same time. Our speakers need a clear route to the green room, and delegates need to know which hall to go to when the first session ends.",
  ],
  [
    "nigeria/anambra",
    "Awards dinner",
    "Table coordination",
    "Our nominees are sitting at different tables across the room. We need ushers who know the seating plan and can quietly bring each group to the stage before their award is announced.",
  ],
  [
    "nigeria/abuja",
    "Live show",
    "Gate management",
    "We’re expecting a rush just before the headline act. Can the team check ticket categories before people reach the doors and guide anyone with a ticket issue to the help desk?",
  ],
  [
    "staff/reception",
    "Private reception",
    "VIP hospitality",
    "Several guests will arrive after dinner starts. We’d like someone at the entrance who can welcome them by name and walk them to their seats without interrupting the speeches.",
  ],
  [
    "staff/crowd",
    "Exhibition",
    "Floor support",
    "Our visitors will be moving between the main exhibition floor and a series of workshops. Can we place ushers at the busiest junctions to help them find each session on time?",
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
      <div className={wrap + " mb-7"}>
        <h2 className="text-4xl font-extrabold tracking-tight md:text-6xl">
          What clients ask for
        </h2>
        {!reduced && (
          <button
            className="sr-only focus:not-sr-only focus:mt-3 focus:underline"
            onClick={() => pause(!paused)}
          >
            {paused ? "Resume cards" : "Pause cards"}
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
            {stories.map(([portrait, name, role, quote]) => (
              <motion.figure
                key={name}
                whileHover={reduced ? undefined : { y: -8 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className={
                  "flex min-h-[24rem] flex-col rounded-[1.6rem] bg-white p-6 shadow-[0_8px_30px_-24px_#0004] sm:min-h-[26rem] sm:p-8 " +
                  (reduced
                    ? ""
                    : "w-[min(85vw,25rem)] even:mt-10 sm:even:mt-16")
                }
              >
                <Quote
                  aria-hidden
                  className="mb-5 size-8 rotate-180 fill-current"
                  strokeWidth={0}
                />
                <blockquote className="mb-9 grow text-base leading-7 text-pretty text-neutral-800">
                  {quote}
                </blockquote>
                <figcaption className="flex items-center gap-3 border-t border-neutral-200 pt-5">
                  <Image
                    width={48}
                    height={48}
                    className="size-12 shrink-0 rounded-full object-cover grayscale"
                    src={"/" + portrait + ".webp"}
                    alt=""
                  />
                  <span>
                    <strong>{name}</strong>
                    <span className="block text-sm text-neutral-600">
                      {role}
                    </span>
                  </span>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        ))}
      </motion.div>
    </section>
  );
}
