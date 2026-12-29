import { Cover } from "@/components/shared/plan-media";
import { pageMetadata } from "@/utils/metadata";
import { publishedPlans } from "@/services/portfolio";
import { serviceById } from "@/data/services";
import { wrap, label, title } from "@/components/layout/brand";
import { Action } from "@/components/shared/editorial";
import { Arrival } from "@/features/home/showcase";

import { notFound } from "next/navigation";
import Link from "next/link";
import { Album } from "@/features/portfolio/album";
import { MapPin, ArrowLeft } from "lucide-react";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const events = await publishedPlans();
  const event = events.find((e) => e.id === id);
  return event
    ? pageMetadata(
        "/portfolio/" + encodeURIComponent(id),
        event.name + " | Auréa Ushers",
        event.brief.slice(0, 160),
      )
    : { robots: { index: false } };
}
export default async function EventPlan({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const events = await publishedPlans();
  const event = events.find((e) => e.id === id);
  if (!event) notFound();
  const next = events[(events.indexOf(event) + 1) % events.length];
  return (
    <div className={wrap + " pt-10 pb-20"}>
      <Link
        href="/portfolio"
        className="inline-flex items-center gap-2 rounded-full border border-neutral-300 px-5 py-3 text-sm font-bold hover:bg-neutral-100"
      >
        <ArrowLeft size={16} />
        All event plans
      </Link>

      <header className="my-8 flex flex-wrap items-end justify-between gap-6 md:my-12">
        <div className="min-w-0">
          <p className={label + " text-neutral-600"}>
            {serviceById(event.service)?.name}
          </p>
          <h1 className={title + " mt-3 max-w-[20ch] wrap-anywhere"}>
            {event.name}
          </h1>
          <p className="mt-5 flex items-center gap-2 font-medium text-neutral-600 wrap-anywhere">
            <MapPin size={18} className="shrink-0" />
            {event.area}
          </p>
        </div>
        <Action href={"/book?service=" + event.service}>
          Plan a similar event
        </Action>
      </header>
      <Album event={event} />
      <section className="mt-14 grid items-start gap-10 border-b border-neutral-200 pb-16 md:mt-20 md:grid-cols-[1.45fr_1fr] md:gap-16">
        <div>
          <h2 className="mb-5 text-4xl font-extrabold tracking-tight md:text-5xl">
            Event brief
          </h2>
          <p className="max-w-xl text-lg leading-relaxed whitespace-pre-line text-neutral-700 wrap-anywhere md:text-xl">
            {event.brief}
          </p>
        </div>
        <aside className="rounded-3xl bg-neutral-950 p-7 text-white md:p-9">
          <h2 className="mb-6 text-2xl font-bold tracking-tight">
            Staff stations
          </h2>
          <ol>
            {event.stations.map((station, i) => (
              <li
                key={i}
                className="flex items-baseline gap-6 border-t border-white/20 py-4 font-semibold wrap-anywhere last:pb-0"
              >
                <span className="text-sm text-neutral-400">0{i + 1}</span>
                {station}
              </li>
            ))}
          </ol>
        </aside>
      </section>
      <section className="my-16">
        <h2 className="mb-10 text-4xl font-extrabold tracking-tight">
          Event timeline
        </h2>
        <div className="grid gap-8 md:grid-cols-3">
          {event.plan.map((p, i) => (
            <Arrival key={p}>
              <h3 className="mb-3 border-t border-black pt-6 text-xl font-bold">
                {["Before opening", "During the event", "At close"][i]}
              </h3>
              <p className="leading-7 whitespace-pre-line text-neutral-700 wrap-anywhere">
                {p}
              </p>
            </Arrival>
          ))}
        </div>
      </section>
      {events.length > 1 && (
        <Link
          href={"/portfolio/" + next.id}
          className="flex items-center gap-6 border-t border-neutral-300 pt-8"
        >
          <Cover
            plan={next}
            className="aspect-square w-20 shrink-0 rounded-lg md:aspect-video md:w-40"
          />
          <div>
            <span className={label}>Next plan</span>
            <p className="mt-2 wrap-anywhere text-xl font-bold md:text-3xl">
              {next.name} ↗
            </p>
          </div>
        </Link>
      )}
    </div>
  );
}
