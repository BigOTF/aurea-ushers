"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Stripes } from "@/components/shared/stripes";
import { wrap } from "@/components/layout/brand";
import { Search, Plus, ArrowUpRight } from "lucide-react";
import Link from "next/link";
const questions = [
  [
    "How many ushers should I request?",
    "Start with one person for each entrance, registration desk and seating area that needs attention at the same time. Include your guest count and venue layout when requesting a quote.",
  ],
  [
    "Can I request a specific dress code?",
    "Yes. Add your colour palette, level of formality and any cultural requirements in the dress code field. The team would confirm wardrobe options before the event.",
  ],
  [
    "Does selecting a date reserve it?",
    "No. We check staffing when you enter your requirements and again when you submit. Our team reviews each request and prepares a quote before confirming your date.",
  ],
  [
    "What if my event runs past midnight?",
    "Enter the start date and time in Lagos time, then the full duration in hours. The review shows the end date and time, including the following morning.",
  ],
  [
    "Can I apply to join the team?",
    "Yes. Use the Join our team form to send us your experience, city and availability.",
  ],
  [
    "How do I get a quote?",
    "Choose your event type and date, then add your venue, guest count and team size. We review those details before sending a quote.",
  ],
  [
    "Can ushers manage a separate VIP entrance?",
    "Yes. Tell us which guests need separate access and who should meet them inside the venue.",
  ],
  [
    "How do I change a request?",
    "Send us your reference and the details you want to change through the contact form. We’ll check availability again if your timing changes.",
  ],
];
const topics = [
  "Staffing",
  "Staffing",
  "Booking",
  "Booking",
  "Careers",
  "Booking",
  "Staffing",
  "Booking",
];
export function Questions({ landing = false }: { landing?: boolean }) {
  const [active, set] = useState<number | null>(landing ? null : 0);
  const [term, search] = useState("");
  const [topic, choose] = useState("All");
  const rows = questions
    .map(([question, answer], i) => ({ question, answer, i }))
    .filter(({ question, answer, i }) =>
      landing
        ? i < 4
        : (topic === "All" || topics[i] === topic) &&
          (question + " " + answer)
            .toLowerCase()
            .includes(term.trim().toLowerCase()),
    );
  const list = (
    <div className="min-w-0">
      {!rows.length && (
        <p role="status" className="rounded-xl bg-neutral-100 p-6">
          No matching questions.{" "}
          <button
            className="font-bold underline"
            onClick={() => {
              choose("All");
              search("");
            }}
          >
            Clear filters
          </button>
        </p>
      )}
      {rows.map(({ question, answer, i }) => {
        const open = active === i;
        return (
          <section
            key={question}
            className={
              "mb-4 rounded-2xl px-5 transition-colors duration-500 sm:px-7 " +
              (open
                ? "bg-neutral-100"
                : "border border-neutral-200 hover:border-neutral-400")
            }
          >
            <h2>
              <button
                className="flex w-full items-center justify-between gap-4 py-6 text-left text-base font-bold sm:text-lg"
                aria-expanded={open}
                aria-controls={"answer" + i}
                onClick={() => set(open ? null : i)}
              >
                {question}
                <motion.span
                  aria-hidden
                  animate={{ rotate: open ? 45 : 0 }}
                  transition={{ duration: 0.45 }}
                  className={
                    "grid size-8 shrink-0 place-items-center rounded-full " +
                    (open ? "bg-black text-white" : "bg-neutral-100")
                  }
                >
                  <Plus size={17} />
                </motion.span>
              </button>
            </h2>
            <div id={"answer" + i}>
              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.45 }}
                    className="overflow-hidden"
                  >
                    <p className="max-w-2xl pb-7 leading-7 text-neutral-700">
                      {answer}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </section>
        );
      })}
      {landing ? (
        <Link
          href="/faq"
          className="mt-4 inline-flex items-center gap-3 rounded-full border border-black px-6 py-3 text-sm font-bold hover:bg-black hover:text-white"
        >
          View all questions <ArrowUpRight size={16} />
        </Link>
      ) : (
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 pt-8">
          <h2 className="text-2xl font-bold tracking-tight">
            Still have a question?
          </h2>
          <Link
            href="/contact"
            className="inline-flex items-center gap-3 rounded-full bg-black px-5 py-3 text-sm font-bold text-white"
          >
            Ask our team <ArrowUpRight size={16} />
          </Link>
        </div>
      )}
    </div>
  );
  if (landing) return list;
  return (
    <>
      <section className="relative isolate overflow-hidden bg-neutral-950 bg-[url(/grain.png)] px-6 pt-40 pb-20 text-center text-white lg:pt-48 lg:pb-28">
        <Stripes className="-z-10 text-white/[.09]" />
        <h1 className="mx-auto max-w-4xl text-5xl font-extrabold leading-[1.04] tracking-[-.04em] text-balance sm:text-7xl lg:text-[5.5rem]">
          Frequently asked <span className="text-neutral-400">questions</span>
        </h1>
        <p className="mx-auto mt-6 max-w-lg leading-7 text-pretty text-neutral-200 sm:text-lg">
          Find out how to book ushers, plan your guest list or join our team in
          Lagos.
        </p>
        <label className="mx-auto mt-9 flex max-w-xl items-center gap-4 rounded-full bg-white px-6 text-black focus-within:ring-2 focus-within:ring-white focus-within:ring-offset-4 focus-within:ring-offset-black">
          <Search size={19} />
          <input
            aria-label="Search questions"
            type="search"
            value={term}
            placeholder="Search questions"
            onChange={(e) => search(e.target.value)}
            className="h-15 w-full min-w-0 outline-none placeholder:text-neutral-600"
          />
        </label>
      </section>
      <div
        className={
          wrap +
          " grid items-start gap-8 py-14 lg:grid-cols-[1fr_3fr] lg:gap-16 lg:py-24"
        }
      >
        <aside className="lg:sticky lg:top-32">
          <h2 className="mb-4 text-xs font-bold tracking-widest text-neutral-600 uppercase">
            Topics
          </h2>
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
            {["All", "Booking", "Staffing", "Careers"].map((name) => (
              <button
                key={name}
                onClick={() => {
                  choose(name);
                  set(null);
                }}
                aria-pressed={topic === name}
                className="relative isolate flex items-center justify-between rounded-xl px-3 py-3 text-left text-sm font-semibold hover:bg-neutral-100 aria-pressed:text-white lg:px-5"
              >
                {topic === name && (
                  <motion.span
                    layoutId="faq-category"
                    className="absolute inset-0 -z-10 rounded-xl bg-black"
                    transition={{ duration: 0.5 }}
                  />
                )}
                {name === "All" ? "All topics" : name}
                <span className="text-xs">
                  {
                    topics.filter(
                      (t, i) =>
                        (name === "All" || t === name) &&
                        questions[i]
                          .join(" ")
                          .toLowerCase()
                          .includes(term.trim().toLowerCase()),
                    ).length
                  }
                </span>
              </button>
            ))}
          </div>
        </aside>
        {list}
      </div>
    </>
  );
}
