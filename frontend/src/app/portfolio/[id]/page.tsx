import { Cover, Media } from "@/components/shared/plan-media";
import { pageMetadata } from "@/utils/metadata";
import { publishedPlans } from "@/services/portfolio";
import { serviceById } from "@/data/services";
import { wrap, label, title } from "@/components/layout/brand";
import { Action } from "@/components/shared/editorial";
import { Arrival } from "@/features/home/showcase";
import { Modal } from "@/components/ui/modal";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Expand, ArrowLeft } from "lucide-react";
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
      <p className={label + " mt-12 text-neutral-600"}>
        Event brief · {event.area}
      </p>
      <h1 className={title + " my-5"}>{event.name}</h1>
      <p className="mb-10 max-w-2xl text-lg leading-8 text-neutral-700">
        {event.brief}
      </p>
      <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
        {event.media?.length ? (
          event.media[0].mime.startsWith("video/") ? (
            <div className="relative min-h-64 overflow-hidden rounded-2xl bg-black md:min-h-96">
              <Media item={event.media[0]} controls contain />
            </div>
          ) : (
            <Modal
              wide
              title={event.media[0].alt}
              trigger={
                <button
                  className="relative min-h-64 overflow-hidden rounded-2xl bg-black md:min-h-96"
                  aria-label="Enlarge photograph"
                >
                  <Media item={event.media[0]} />
                  <Expand
                    className="absolute right-4 bottom-4 rounded-md bg-white p-3"
                    size={44}
                  />
                </button>
              }
            >
              <div className="relative h-[65svh] bg-black">
                <Media item={event.media[0]} contain />
              </div>
            </Modal>
          )
        ) : (
          <Modal
            wide
            title={event.name}
            trigger={
              <button
                className="group relative min-h-64 overflow-hidden rounded-xl md:min-h-96"
                aria-label="Enlarge photograph"
              >
                <Image
                  fill
                  preload
                  sizes="(min-width:1024px) 60vw,100vw"
                  src={"/" + event.image + ".webp"}
                  alt={event.alt}
                  className="object-cover grayscale motion-safe:transition-transform motion-safe:duration-1000 group-hover:scale-105"
                />
                <Expand
                  className="absolute right-4 bottom-4 rounded-md bg-white p-3"
                  size={44}
                />
              </button>
            }
          >
            <Image
              width={1600}
              height={1100}
              src={"/" + event.image + ".webp"}
              alt={event.alt}
              className="max-h-[70svh] w-full object-contain grayscale"
            />
          </Modal>
        )}
        <aside className="rounded-xl bg-neutral-100 p-7 md:p-10">
          <p className={label}>{serviceById(event.service)?.name}</p>
          <h2 className="mt-6 text-3xl font-bold">Staff stations</h2>
          <ul className="my-7">
            {event.stations.map((s, i) => (
              <li
                className="flex gap-5 border-t border-black/15 py-3 font-semibold"
                key={s}
              >
                <span className="text-neutral-600">0{i + 1}</span>
                {s}
              </li>
            ))}
          </ul>
          <Action href={"/book?service=" + event.service}>
            Plan a similar event
          </Action>
        </aside>
      </div>
      {event.media && event.media.length > 1 && (
        <section className="mt-10 grid gap-5 sm:grid-cols-2">
          {event.media.slice(1).map((item) => (
            <Modal
              key={item.id}
              wide
              title={item.alt}
              trigger={
                <button
                  className="relative aspect-video overflow-hidden rounded-2xl bg-black"
                  aria-label={"Open " + item.alt}
                >
                  <Media item={item} />
                </button>
              }
            >
              <div className="relative h-[65svh] bg-black">
                <Media item={item} controls contain />
              </div>
            </Modal>
          ))}
        </section>
      )}
      <section className="my-20">
        <h2 className="mb-10 text-4xl font-extrabold tracking-tight">
          How the shift runs
        </h2>
        <div className="grid gap-8 md:grid-cols-3">
          {event.plan.map((p, i) => (
            <Arrival key={p}>
              <h3 className="mb-3 border-t border-black pt-6 text-xl font-bold">
                {["Before opening", "During the event", "At close"][i]}
              </h3>
              <p className="leading-7 text-neutral-700">{p}</p>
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
            <p className="mt-2 text-xl font-bold md:text-3xl">{next.name} ↗</p>
          </div>
        </Link>
      )}
    </div>
  );
}
