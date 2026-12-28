"use client";
import { Intro } from "@/components/intro";
import { wrap } from "@/components/brand";
import { events } from "@/lib/events";
import { services } from "@/lib/services";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
export default function Portfolio() {
  const [filter, set] = useState("all");
  const results = events.filter((e) => filter === "all" || e.id === filter);
  return (
    <>
      <Intro eyebrow="Portfolio" heading="Behind the welcome">
        Browse illustrative event plans paired with independent photography.
      </Intro>
      <div className={wrap + " mb-24"}>
        <div
          role="group"
          aria-label="Filter events"
          className="mb-10 flex flex-wrap gap-x-6 gap-y-2"
        >
          {[{ id: "all", name: "All events" }, ...services].map((s) => (
            <motion.button
              whileTap={{ scale: 0.96 }}
              key={s.id}
              className="relative py-3 text-sm"
              aria-pressed={filter === s.id}
              onClick={() => set(s.id)}
            >
              {s.name}
              {filter === s.id && (
                <motion.span
                  layoutId="filter"
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-black"
                />
              )}
            </motion.button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={filter}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid gap-10 lg:grid-cols-3"
          >
            {results.map((e) => (
              <Link href={"/portfolio/" + e.id} key={e.id}>
                <Image
                  className="aspect-[4/5] w-full object-cover grayscale"
                  width={1536}
                  height={1024}
                  sizes="(min-width:640px) 45vw,100vw"
                  src={"/" + e.id + ".webp"}
                  alt={e.alt}
                />
                <h2 className="mt-4 font-bold text-4xl">{e.name}</h2>
                <p className="mt-3 leading-7">{e.brief}</p>
                <span className="mt-4 inline-block border-b text-sm font-semibold text-black">
                  View event plan ↗
                </span>
              </Link>
            ))}
            {!results.length && (
              <p role="status">
                No studies in this category yet.{" "}
                <button className="underline" onClick={() => set("all")}>
                  Show all events
                </button>
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  );
}
