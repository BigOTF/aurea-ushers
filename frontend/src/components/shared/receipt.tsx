"use client";
import { motion } from "framer-motion";
import { Check, Copy, Download, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { displayReference } from "@/utils/reference";
import type { Receipt as Confirmation } from "@/services/api";
export function Receipt({ receipt }: { receipt: Confirmation }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    heading.current?.focus({ preventScroll: true });
  }, []);
  const [notice, set] = useState("");
  const code = displayReference(receipt.reference);
  const booking = receipt.status === "requested";
  const title = booking ? "Booking request received" : "Submission received";
  const note = booking
    ? "We’ll check staffing and prepare your quote. Your date isn’t reserved until we confirm it."
    : "Keep this code handy if you contact us about your submission.";
  const file = [
    "Auréa Ushers",
    title,
    "Reference: " + code,
    note,
    "Record ID: " + receipt.reference,
  ].join("\n");
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55 }}
      className="mx-auto my-10 max-w-xl rounded-3xl border border-neutral-200 bg-white p-6 text-center shadow-sm sm:p-10"
    >
      <div role="status">
        <Check className="mx-auto mb-6 size-14 rounded-full bg-black p-4 text-white" />
        <h2
          ref={heading}
          tabIndex={-1}
          className="focus:outline-none text-3xl font-extrabold tracking-tight text-balance"
        >
          {title}
        </h2>
        <p className="mx-auto mt-4 max-w-sm text-pretty leading-7 text-neutral-600">
          {note}
        </p>
      </div>
      <div className="my-7 rounded-2xl bg-neutral-100 p-5">
        <p className="text-xs font-bold tracking-widest uppercase">
          Your reference
        </p>
        <p className="my-4 font-mono text-[clamp(1rem,5vw,1.7rem)] font-bold select-all">
          {code}
        </p>
        <div className="flex flex-wrap justify-center gap-2 text-sm font-bold">
          <button
            className="flex items-center gap-2 rounded-lg bg-black px-4 py-3 text-white"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(code);
                set("Reference copied");
              } catch {
                set(
                  "Select the code above to copy it, or download your receipt.",
                );
              }
            }}
          >
            <Copy size={15} />
            Copy
          </button>
          <a
            className="flex items-center gap-2 rounded-lg bg-white px-4 py-3"
            href={"data:text/plain;charset=utf-8," + encodeURIComponent(file)}
            download={"Aurea-" + code + ".txt"}
          >
            <Download size={15} />
            Download
          </a>
        </div>
        <p role="status" className="text-sm not-empty:mt-3">
          {notice}
        </p>
      </div>
      {booking && (
        <Link
          className="mb-5 block font-semibold underline underline-offset-4"
          href="/quote"
        >
          Reschedule or update staffing
        </Link>
      )}
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-bold"
      >
        Back to home <ArrowRight size={16} />
      </Link>
    </motion.section>
  );
}
