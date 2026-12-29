"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Search } from "lucide-react";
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
  const [active, set] = useState<number | null>(landing ? 0 : null);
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
  return (
    <>
      <div className="min-w-0">
        {!landing && (
          <>
            <label className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-neutral-50 px-5 focus-within:border-black">
              <Search size={19} />
              <input
                aria-label="Search questions"
                type="search"
                placeholder="Search questions"
                value={term}
                onChange={(e) => search(e.target.value)}
                className="h-14 w-full min-w-0 outline-none placeholder:text-neutral-500"
              />
            </label>
            <div className="my-6 flex flex-wrap gap-2">
              {["All", "Booking", "Staffing", "Careers"].map((name) => (
                <motion.button
                  key={name}
                  aria-pressed={topic === name}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    choose(name);
                    set(null);
                  }}
                  className="rounded-full border border-neutral-200 px-3 hover:border-black transition-colors duration-500 py-2 text-sm font-semibold aria-pressed:bg-black aria-pressed:text-white"
                >
                  {name}
                </motion.button>
              ))}
            </div>
            {!rows.length && (
              <p role="status">
                No matching questions.{" "}
                <button
                  className="font-bold underline"
                  onClick={() => {
                    search("");
                    choose("All");
                  }}
                >
                  Clear filters
                </button>
              </p>
            )}
          </>
        )}
        {rows.map(({ question, answer, i }) => {
          const open = i === active;
          return (
            <section
              key={question}
              className={
                landing
                  ? "mb-3 rounded-2xl border border-neutral-200 bg-white transition-colors duration-500 hover:border-neutral-400 px-5 has-[[aria-expanded=true]]:bg-neutral-100"
                  : "mb-3 rounded-2xl border border-neutral-200 bg-white px-5 transition-colors duration-500 hover:border-neutral-400 sm:px-8 has-[[aria-expanded=true]]:bg-black has-[[aria-expanded=true]]:text-white"
              }
            >
              <h2>
                <button
                  aria-expanded={open}
                  aria-controls={"answer" + i}
                  onClick={() => set(open ? null : i)}
                  className={
                    landing
                      ? "flex w-full items-center justify-between gap-4 py-5 text-left font-semibold text-black"
                      : "flex w-full items-center justify-between gap-4 py-6 text-left text-lg font-bold md:text-xl"
                  }
                >
                  <span>{question}</span>
                  <motion.span
                    aria-hidden
                    initial={false}
                    animate={{
                      backgroundColor: open
                        ? landing
                          ? "#111"
                          : "#525252"
                        : "#aaa",
                    }}
                    className="flex h-7 w-12 shrink-0 items-center rounded-full p-1"
                  >
                    <motion.span
                      className="size-5 rounded-full bg-white shadow-sm"
                      initial={false}
                      animate={{ x: open ? 20 : 0 }}
                      transition={{
                        type: "spring",
                        stiffness: 440,
                        damping: 30,
                      }}
                    />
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
                      className="overflow-hidden"
                    >
                      <p className="max-w-2xl pb-8 leading-7">{answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </section>
          );
        })}
        {landing && (
          <Link
            className="mt-7 inline-block rounded-full border border-black px-6 py-3 text-sm font-bold hover:bg-black hover:text-white"
            href={landing ? "/faq" : "/contact"}
          >
            {landing ? "View all questions ↗" : "Ask a different question"}
          </Link>
        )}
      </div>
    </>
  );
}
