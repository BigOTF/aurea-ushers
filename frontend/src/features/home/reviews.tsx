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
    "We changed the guest list twice on launch morning. By the time the first car pulled up, the desk team had every name in order. I could actually spend the first hour talking to our guests.",
  ],
  [
    "staff/stage",
    "Conference",
    "Speaker arrivals",
    "One of our speakers arrived with five minutes to spare. An usher met her at the entrance and took her straight to the stage manager. We started on time, and she still had a minute to catch her breath.",
  ],
  [
    "nigeria/anambra",
    "Awards dinner",
    "Table coordination",
    "The team knew where every nominee was seated. Each time we called a category, the next group was already waiting in the wings. It made the whole evening feel beautifully rehearsed.",
  ],
  [
    "staff/live",
    "Live show",
    "Gate management",
    "Just before the headline set, everyone seemed to arrive at once. The team opened another lane and helped people sort out ticket issues away from the queue. The entrance stayed calm all night.",
  ],
  [
    "staff/reception",
    "Private reception",
    "Guest hospitality",
    "My mum arrived halfway through the speeches. An usher met her at the car, took her in through the side entrance and helped her find our table. That small kindness meant the world to us.",
  ],
  [
    "staff/crowd",
    "Exhibition",
    "Floor support",
    "We moved a workshop upstairs at the last minute. The ushers were waiting at the old room to walk people to the new one. Even our exhibitors mentioned how easy it was to get around.",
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
          Event reviews
        </h2>
        <p className="mt-3 text-sm text-neutral-600">
          Example feedback by event type
        </p>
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
