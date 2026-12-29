import Link from "next/link";
import type { ReactNode } from "react";
import { Stripes } from "./stripes";
export function Policy({
  title,
  sections,
}: {
  title: string;
  sections: [string, ReactNode][];
}) {
  return (
    <article>
      <header className="relative isolate overflow-hidden bg-neutral-950 px-6 py-24 text-center text-white">
        <Stripes className="-z-10 text-white/10" />
        <h1 className="text-5xl font-bold tracking-tight md:text-7xl">
          {title}
        </h1>
      </header>
      <div className="mx-auto grid max-w-6xl items-start gap-12 px-6 py-16 lg:grid-cols-[16rem_1fr] lg:py-24">
        <nav
          aria-label="On this page"
          className="grid gap-4 border-l pl-5 text-sm font-medium text-neutral-600 lg:sticky lg:top-28"
        >
          {sections.map(([heading], i) => (
            <a
              className="hover:text-black hover:underline"
              href={"#section-" + i}
              key={heading}
            >
              {heading}
            </a>
          ))}
        </nav>
        <div className="max-w-2xl space-y-10 text-neutral-700 [&_a]:underline [&_a]:underline-offset-4">
          {sections.map(([heading, body], i) => (
            <section className="scroll-mt-28" id={"section-" + i} key={heading}>
              <h2 className="mb-3 text-2xl font-semibold tracking-tight text-black">
                {heading}
              </h2>
              <p className="leading-8">{body}</p>
            </section>
          ))}
          <Link className="inline-block" href="/contact">
            Contact Auréa Ushers
          </Link>
        </div>
      </div>
    </article>
  );
}
