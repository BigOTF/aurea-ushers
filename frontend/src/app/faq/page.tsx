import { Questions } from "@/features/faq/questions";
import { wrap } from "@/components/layout/brand";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
export default function FAQ() {
  return (
    <div
      className={
        wrap +
        " grid items-start gap-10 py-12 lg:grid-cols-[2fr_3fr] lg:gap-20 lg:py-24"
      }
    >
      <aside className="lg:sticky lg:top-32">
        <h1 className="text-5xl font-extrabold leading-[1.04] tracking-tight md:text-7xl">
          Frequently asked questions
        </h1>
        <p className="mt-6 mb-4 max-w-xs leading-7 text-neutral-600">
          Have a question about your venue or guest list?
        </p>
        <Link
          href="/contact"
          className="inline-flex items-center gap-3 rounded-full bg-black px-5 py-3 text-sm font-bold text-white"
        >
          Ask our team <ArrowUpRight size={16} />
        </Link>
      </aside>
      <Questions />
    </div>
  );
}
