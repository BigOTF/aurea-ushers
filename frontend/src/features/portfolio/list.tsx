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
        <h1 className={title}>
          Inside the
          <br />
          event plan.
        </h1>
        <p className="max-w-lg leading-7 text-neutral-700">
          Sample staffing plans for Nigerian events. Photos are illustrative.
        </p>
      </div>
      {!events.length && <p className="mt-10">No plans published yet.</p>}
      <div
        role="group"
        aria-label="Filter events"
        className="my-10 flex flex-wrap gap-2 border-y border-neutral-200 py-5"
      >
        {filters.map((id) => (
          <motion.button
            key={id}
            whileTap={{ scale: 0.96 }}
            className="relative isolate rounded-md px-3 py-3 text-sm font-bold text-black hover:bg-neutral-100 aria-pressed:text-white md:px-5"
            aria-pressed={filter === id}
            onClick={() => set(id)}
          >
            {filter === id && (
              <motion.span
                layoutId="selected-category"
                transition={{ duration: reduced ? 0 : 0.22 }}
                className="absolute inset-0 -z-10 rounded-md bg-black"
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
              className="group block"
            >
              <Photo
                id={e.image}
                priority={i < 2}
                alt={e.alt}
                className="aspect-[3/2] rounded-xl motion-safe:transition-transform group-hover:-translate-y-1"
              />
              <div className="mt-5 flex flex-wrap justify-between gap-2 text-xs font-bold uppercase tracking-wider text-neutral-600">
                <span>{serviceById(e.service)?.name}</span>
                <span>{e.area}</span>
              </div>
              <div className="mt-3 flex items-start justify-between gap-5">
                <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">
                  {e.name}
                </h2>
                <ArrowUpRight className="size-8 shrink-0" />
              </div>
              <p className="mt-3 max-w-lg leading-7 text-neutral-700">
                {e.brief}
              </p>
            </Link>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
