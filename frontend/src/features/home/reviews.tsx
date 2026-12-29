"use client";
import { useRef, useState } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { Pause, Play } from "lucide-react";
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
  const x = useMotionValue(0);
  useAnimationFrame((_, delta) => {
    if (reduced || hover || paused || !lane.current) return;
    const width = lane.current.offsetWidth / 2;
    if (width) x.set((x.get() - Math.min(delta, 64) * 0.036) % width);
  });
  return (
    <section className="overflow-hidden bg-neutral-100 py-16 lg:py-24">
      <div className={wrap + " mb-10 flex items-center justify-between gap-4"}>
        <h2 className="text-4xl font-extrabold tracking-tight md:text-6xl">
          What clients say
        </h2>
        {!reduced && (
          <button
            className="grid size-11 shrink-0 place-items-center rounded-full border border-neutral-300 hover:bg-white"
            aria-label={paused ? "Play reviews" : "Pause reviews"}
            onClick={() => pause(!paused)}
          >
            {paused ? <Play size={17} /> : <Pause size={17} />}
          </button>
        )}
      </div>
      <motion.div
        ref={lane}
        style={{ x: reduced ? 0 : x }}
        onHoverStart={() => setHover(true)}
        onHoverEnd={() => setHover(false)}
        className={
          reduced
            ? wrap + " grid gap-5 md:grid-cols-2 lg:grid-cols-3"
            : "mx-auto flex w-max"
        }
      >
        {(reduced ? [0] : [0, 1]).map((copy) => (
          <div
            key={copy}
            aria-hidden={copy === 1}
            className={
              reduced
                ? "contents"
                : "flex min-w-[100vw] justify-around gap-5 pr-5"
            }
          >
            {stories.map(([portrait, name, role, quote]) => (
              <figure
                key={name}
                className={
                  "flex flex-col rounded-2xl bg-white p-7 sm:p-8 " +
                  (reduced ? "" : "w-[min(84vw,26rem)]")
                }
              >
                <span
                  aria-hidden
                  className="h-10 text-6xl font-extrabold leading-none"
                >
                  “
                </span>
                <blockquote className="mb-7 grow leading-7">{quote}</blockquote>
                <figcaption className="flex items-center gap-3 border-t border-neutral-200 pt-5">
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
                      className="grid size-12 place-items-center rounded-full bg-black font-bold text-white"
                    >
                      {name[0] + name.split(" ")[1][0]}
                    </span>
                  )}
                  <span>
                    <strong>{name}</strong>
                    <span className="block text-sm text-neutral-600">
                      {role}
                    </span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        ))}
      </motion.div>
      <details className={wrap + " mt-6 text-xs text-neutral-600"}>
        <summary className="w-fit cursor-pointer">About these reviews</summary>
        <p className="mt-2">
          These reviews and portraits illustrate the portfolio demo.
        </p>
      </details>
    </section>
  );
}
