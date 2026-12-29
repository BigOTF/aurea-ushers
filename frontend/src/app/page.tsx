import { Reviews } from "@/features/home/reviews";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  ScanLine,
  Signpost,
  ContactRound,
  Armchair,
} from "lucide-react";
import { Hero, Occasions, Arrival } from "@/features/home/showcase";
import { wrap } from "@/components/layout/brand";
import { Questions } from "@/features/faq/questions";
const duties = [
  [ScanLine, "Guest check-in"],
  [Signpost, "Wayfinding"],
  [Armchair, "Seating support"],
  [ContactRound, "VIP protocol"],
] as const;
const heading =
  "text-4xl font-extrabold leading-[1.05] tracking-[-.05em] md:text-6xl";
export default function Home() {
  return (
    <>
      <Hero />
      <div className="border-b border-neutral-200 bg-neutral-50">
        <ul
          className={
            wrap + " grid grid-cols-2 gap-y-6 py-8 md:grid-cols-4 md:py-10"
          }
        >
          {duties.map(([Icon, title]) => (
            <li
              key={title}
              className="flex items-center gap-2 text-xs font-bold tracking-tight sm:gap-4 sm:text-lg md:justify-center md:border-l md:border-neutral-300 md:first:border-0"
            >
              <Icon strokeWidth={1.6} className="size-5 sm:size-7" />
              {title}
            </li>
          ))}
        </ul>
      </div>
      <Occasions />
      <section className="bg-black bg-[url(/grain.png)] py-20 text-white">
        <div className={wrap}>
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <h2 className={heading}>On the ground</h2>
            <Link
              className="inline-flex items-center gap-3 rounded-md bg-white px-5 py-3 text-sm font-bold text-black hover:bg-neutral-200"
              href="/portfolio"
            >
              Explore event plans <ArrowUpRight size={18} />
            </Link>
          </div>
          <div className="grid gap-9 md:grid-cols-[1.35fr_1fr_1fr]">
            {[
              [
                "group",
                "Registration",
                "We check invitations, issue badges and direct walk-in guests to a separate desk.",
              ],
              [
                "forum",
                "Floor coordination",
                "A floor lead briefs the team on room changes, session times and accessible routes.",
              ],
              [
                "lagos",
                "Guest movement",
                "We manage queues at busy entrances and guide guests between sessions and exits.",
              ],
            ].map(([id, h, p]) => (
              <article key={id}>
                <div className="relative aspect-[4/3]">
                  <Image
                    fill
                    className="object-cover grayscale"
                    sizes="(min-width:768px) 30vw,100vw"
                    src={"/nigeria/" + id + ".webp"}
                    alt=""
                  />
                </div>
                <h3 className="mt-6 mb-3 text-2xl font-bold tracking-tight">
                  {h}
                </h3>
                <p className="leading-7 text-neutral-300">{p}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <Arrival>
        <Reviews />
      </Arrival>
      <section
        className={
          wrap + " grid gap-10 py-20 lg:grid-cols-[2fr_3fr] lg:gap-20 lg:py-28"
        }
      >
        <div>
          <h2 className={heading}>Before you book</h2>
          <p className="my-6 max-w-xs leading-7">
            Unsure how many ushers your venue needs?
          </p>
          <Link
            className="inline-flex items-center gap-3 rounded-md border border-black px-6 py-3 text-sm font-bold hover:bg-black hover:text-white"
            href="/contact"
          >
            Ask our team <ArrowUpRight size={16} />
          </Link>
        </div>
        <Questions landing />
      </section>
    </>
  );
}
