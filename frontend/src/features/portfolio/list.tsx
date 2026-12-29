"use client";
import { wrap, title } from "@/components/layout/brand";
import { Photo } from "@/components/shared/editorial";
import type { Plan } from "@/types/management";
import { serviceById } from "@/data/services";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
export default function Portfolio({ events }: { events: Plan[] }) {
  const filters = ["all", ...new Set(events.map((e) => e.service))];

  const [filter, set] = useState("all");
  const reduced = useReducedMotion();
  const results = events.filter(
    (e) => filter === "all" || e.service === filter,
  );
  return (
    <div className={wrap + " py-14 md:py-20"}>
      <div className="grid items-end gap-6 lg:grid-cols-[1.2fr_1fr]">
        <h1 className={title}>Event portfolio.</h1>
        <p className="max-w-md text-lg leading-8 text-neutral-700 lg:justify-self-end">
          Explore sample staffing plans from guest check-in to the final
          handover. Photos are illustrative.
        </p>
      </div>
      {!events.length && <p className="mt-10">No plans published yet.</p>}
      <div
        role="group"
        aria-label="Filter events"
        className="mt-8 mb-10 flex flex-wrap gap-2 border-t border-neutral-200 pt-6"
      >
        {filters.map((id) => (
          <motion.button
            key={id}
            whileTap={{ scale: 0.96 }}
            className="relative isolate rounded-full bg-neutral-100 px-3 py-3 text-sm font-bold text-black hover:bg-neutral-200 aria-pressed:text-white md:px-5"
            aria-pressed={filter === id}
            onClick={() => set(id)}
          >
            {filter === id && (
              <motion.span
                layoutId="selected-category"
                transition={{ duration: reduced ? 0 : 0.45 }}
                className="absolute inset-0 -z-10 rounded-full bg-black"
              />
            )}
            {serviceById(id)?.name ?? "All events"}
          </motion.button>
        ))}
      </div>
      <p role="status" className="sr-only">
        {results.length} sample plans
      </p>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={filter}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="grid gap-x-8 gap-y-14 md:grid-cols-2"
        >
          {results.map((e, i) => (
            <Link
              href={"/portfolio/" + e.id}
              key={e.id}
              className={
                "group relative block " +
                (i === 0
                  ? "md:col-span-2 md:isolate md:flex md:min-h-[clamp(26rem,42vw,39rem)] md:flex-col md:justify-end md:overflow-hidden md:rounded-3xl md:bg-black md:p-12 md:text-white"
                  : "")
              }
            >
              <Photo
                id={e.image}
                priority={i < 2}
                alt={e.alt}
                className={
                  "aspect-[3/2] rounded-2xl " +
                  (i === 0
                    ? "md:absolute! md:inset-0 md:-z-10 md:aspect-auto md:after:absolute md:after:inset-0 md:after:bg-linear-to-t md:after:from-black/95 md:after:via-black/40 md:after:to-transparent"
                    : "")
                }
              />
              <div
                className={
                  "mt-5 flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-wider " +
                  (i === 0 ? "md:text-white" : "text-neutral-600")
                }
              >
                <span>{serviceById(e.service)?.name}</span>
                <span className="size-1 rounded-full bg-current" aria-hidden />
                <span>{e.area}</span>
              </div>
              <div className="mt-3 flex items-start justify-between gap-5">
                <h2
                  className={
                    "text-3xl font-extrabold tracking-tight " +
                    (i === 0 ? "md:text-6xl" : "md:text-4xl")
                  }
                >
                  {e.name}
                </h2>
                <ArrowUpRight className="size-10 shrink-0 rounded-full border p-2 transition-colors group-hover:bg-black group-hover:text-white" />
              </div>
              <p
                className={
                  "mt-3 max-w-lg leading-7 " +
                  (i === 0 ? "md:text-neutral-100" : "text-neutral-700")
                }
              >
                {e.brief}
              </p>
            </Link>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
