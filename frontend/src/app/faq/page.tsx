"use client";
import { Intro } from "@/components/intro";
import { wrap } from "@/components/brand";
import { Plus } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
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
    "No. This website is a portfolio preview. The calendar lets you explore possible dates without checking capacity or making a reservation.",
  ],
  [
    "What if my event runs past midnight?",
    "Enter the start date and time in Lagos time, then the full duration in hours. The review shows the end date and time, including the following morning.",
  ],
  [
    "Can I apply to join the team?",
    "The recruitment preview lets you describe your experience and availability. Applications are not being collected through this demo.",
  ],
];
export default function FAQ() {
  const [active, set] = useState<number | null>(null);
  return (
    <>
      <Intro eyebrow="FAQ" heading="Before your event" />
      <div className={wrap + " mb-24"}>
        {questions.map(([question, answer], i) => {
          const open = i === active;
          return (
            <section key={question} className="border-t border-ink/20">
              <h2>
                <button
                  aria-expanded={open}
                  aria-controls={"answer" + i}
                  onClick={() => set(open ? null : i)}
                  className="flex w-full items-center justify-between gap-4 py-6 text-left font-serif text-3xl"
                >
                  <span>{question}</span>
                  <motion.span animate={{ rotate: open ? 45 : 0 }}>
                    <Plus />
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
        <Link
          className="mt-10 inline-block underline underline-offset-4"
          href="/contact"
        >
          Ask a different question
        </Link>
      </div>
    </>
  );
}
