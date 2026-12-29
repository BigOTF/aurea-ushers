import { pageMetadata } from "@/utils/metadata";
export const metadata = pageMetadata(
  "/services",
  "Event staffing services | Auréa Ushers",
  "Compare front desk, ushering and VIP staffing for corporate events, live shows and celebrations in Lagos.",
);
import type { Plan } from "@/types/management";
import { ScrollPhoto } from "@/components/shared/scroll-photo";
import Image from "next/image";
import { publishedPlans } from "@/services/portfolio";
import { wrap, title } from "@/components/layout/brand";
import { Photo, sectionTitle } from "@/components/shared/editorial";
import { Arrival } from "@/features/home/showcase";
import { services } from "@/data/services";
import { events } from "@/data/events";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";

const briefs: Record<string, string> = {
  conference:
    "Share the registration window, session schedule and how you’ll issue badges.",
  live: "Send the venue map, ticket categories, door times and production contacts.",
  vip: "Tell us about arrival windows, guest access levels and the handover to your team.",
  dinner: "Share the table plan, programme cues and any surprise arrivals.",
  wedding:
    "Include both families’ seating preferences, the running order and transport arrangements.",
};
export default async function Services() {
  // Keep the service directory available during API cold starts.
  const live = await publishedPlans().catch((): Plan[] => []);
  const directory = ["conference", "live", "vip", "dinner", "wedding"].map(
    (id) => ({
      service: services.find((s) => s.id === id)!,
      example:
        live.find((e) => e.service === id) ??
        events.find((e) => e.service === id)!,
    }),
  );

  return (
    <>
      <header className="relative isolate overflow-hidden bg-black text-white">
        <ScrollPhoto className="absolute! inset-0 -z-10">
          <Image
            fill
            preload
            sizes="100vw"
            className="object-cover grayscale opacity-35"
            src="/staff/stage.webp"
            alt=""
          />
        </ScrollPhoto>
        <div
          className={
            wrap +
            " grid items-center gap-10 py-16 lg:grid-cols-[1.4fr_1fr] lg:py-24"
          }
        >
          <div>
            <h1 className={title}>
              Staffing for
              <br />
              your event.
            </h1>
            <p className="mt-7 max-w-lg text-lg leading-8 text-neutral-300">
              From the registration desk to the front row, we guide guests
              through your venue.
            </p>
          </div>
          <nav
            aria-label="Service directory"
            className="rounded-3xl border border-white/20 bg-black/50 px-6 py-3 backdrop-blur-md"
          >
            {directory.map(({ service: s }) => (
              <Link
                key={s.id}
                href={"#" + s.id}
                className="group flex items-center gap-5 border-b border-white/30 py-4 last:border-0 text-lg font-bold"
              >
                {s.name}
                <ArrowUpRight
                  className="ml-auto motion-safe:transition-transform motion-safe:duration-500 group-hover:rotate-90"
                  size={19}
                />
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <div className={wrap}>
        {directory.map(({ service: s, example: e }, i) => (
          <article
            id={s.id}
            key={s.id}
            className="grid items-center gap-8 border-b border-neutral-300 py-14 last:border-0 lg:grid-cols-2 lg:gap-16 lg:py-20"
          >
            <div className={i % 2 ? "lg:order-last" : ""}>
              <Arrival>
                <Photo
                  id={e.image}
                  className="aspect-[5/4] rounded-2xl"
                  alt={e.alt}
                />
              </Arrival>
            </div>
            <div>
              <span className="mb-5 flex items-center gap-3 text-sm font-bold tabular-nums">
                <span className="w-9 border-t" />0{i + 1}
              </span>
              <h2
                className={
                  sectionTitle + " lg:text-[clamp(2.5rem,3.8vw,3.6rem)]"
                }
              >
                {s.name}
              </h2>
              <p className="my-5 leading-7 text-neutral-700">{s.copy}</p>
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
                {e.stations.map((station) => (
                  <li key={station} className="flex items-center gap-1">
                    <Check size={16} />
                    {station}
                  </li>
                ))}
              </ul>
              <p className="my-7 rounded-xl bg-neutral-100 px-5 py-4 text-sm leading-6">
                {briefs[s.id]}
              </p>
              <div className="flex flex-wrap items-center gap-6">
                <Link
                  aria-label={"Book " + s.name}
                  className="inline-flex items-center gap-4 rounded-full bg-black px-5 py-4 text-sm font-bold text-white hover:bg-neutral-700"
                  href={"/book?service=" + s.id}
                >
                  Book {s.name} <ArrowUpRight size={17} />
                </Link>
                {live.includes(e) && (
                  <Link
                    className="border-b text-sm font-bold"
                    href={"/portfolio/" + e.id}
                  >
                    View event plan
                  </Link>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="bg-neutral-100">
        <section
          className={wrap + " grid items-center gap-8 py-16 md:grid-cols-2"}
        >
          <h2 className="text-4xl font-extrabold tracking-tight">
            Need a mix of roles?
          </h2>
          <div>
            <p className="mb-5 leading-7">
              For a conference followed by an awards dinner, start with the
              conference and add the evening shift under special requests.
              Include the changeover time and any second venue.
            </p>
            <Link className="border-b font-bold" href="/contact">
              Discuss your staffing needs ↗
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
