import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Hero, Occasions, Arrival } from "@/components/showcase";
import { wrap } from "@/components/brand";
import { Questions } from "@/components/questions";
const stories = [
  [
    "TA",
    "Tomi A.",
    "Bride",
    "My grandmother was already seated with her sisters by the time I walked in. I’d worried all week about her finding the right entrance, and she was there before me.",
  ],
  [
    "CO",
    "Chidi O.",
    "Conference organiser",
    "Our speakers and delegates arrived on the same bus. The ushers split the queue at the door and got everyone to the right desk before the first session.",
  ],
  [
    "FK",
    "Funmi K.",
    "Birthday host",
    "I usually spend the first hour of a party answering my phone. This time I got to sit down with my friends before the starters came out.",
  ],
];
const heading =
  "font-serif text-[clamp(2.8rem,5vw,4.7rem)] leading-[1] tracking-tight text-wine";
function Reviews() {
  return (
    <section className="bg-[#f2ebe3] py-20 lg:py-28">
      <div className={wrap}>
        <div className="mb-6 flex -space-x-2" aria-hidden>
          {stories.map(([initials]) => (
            <span
              key={initials}
              className="grid size-11 place-items-center rounded-full border-2 border-ivory bg-wine font-serif text-lg text-gold even:bg-ink"
            >
              {initials}
            </span>
          ))}
        </div>
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <h2 className={heading}>
            What our <em>clients</em> say
          </h2>
          <p className="text-sm text-wine">
            Sample testimonials · Portfolio demo
          </p>
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          {stories.map(([initials, name, role, quote]) => (
            <figure
              key={name}
              className="flex flex-col rounded-2xl bg-white p-7 md:p-9"
            >
              <span
                aria-hidden
                className="h-12 font-serif text-8xl leading-[.95] text-wine"
              >
                “
              </span>
              <blockquote className="mt-2 mb-8 grow leading-7">
                {quote}
              </blockquote>
              <figcaption className="flex items-center gap-3 border-t border-wine/15 pt-5">
                <span className="grid size-12 place-items-center rounded-full bg-wine font-serif text-xl text-gold">
                  {initials}
                </span>
                <span>
                  <strong>{name}</strong>
                  <span className="block text-sm text-wine/80">{role}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
export default function Home() {
  return (
    <>
      <Hero />
      <Arrival>
        <section
          className={
            wrap +
            " grid items-center gap-12 py-20 lg:grid-cols-2 lg:gap-24 lg:py-32"
          }
        >
          <div className="relative aspect-square">
            <Image
              fill
              src="/landing/preparations.webp"
              sizes="(min-width:1024px) 45vw,100vw"
              className="rounded-t-full object-cover"
              alt="Bridesmaids helping the bride get ready"
            />
          </div>
          <div>
            <h2 className={heading}>
              You host.
              <br />
              <em>We’ll take the door.</em>
            </h2>
            <p className="my-7 max-w-lg text-lg leading-8">
              There’s a moment between stepping out of the car and spotting a
              familiar face. That’s where our ushers come in.
            </p>
            <p className="mb-8 max-w-lg leading-7">
              Before guests arrive, we walk the venue with your planner, check
              the seating chart and agree on who needs a little extra help. When
              the doors open, everyone knows where to go.
            </p>
            <Link
              className="inline-flex items-center gap-4 border-b pb-2 font-semibold text-wine"
              href="/about"
            >
              Meet Auréa <ArrowUpRight size={18} />
            </Link>
          </div>
        </section>
      </Arrival>
      <Occasions />
      <section className={wrap + " py-20 lg:py-28"}>
        <div className="mb-12 flex flex-wrap items-end justify-between gap-5">
          <h2 className={heading}>
            Inside the <em>occasion</em>
          </h2>
          <Link className="border-b pb-1 text-sm" href="/portfolio">
            Explore sample event plans ↗
          </Link>
        </div>
        <div className="grid gap-8 md:grid-cols-[1.35fr_1fr]">
          {[
            ["wedding", "party", "A wedding in rose gold"],
            ["dinner", "flowers", "Dinner at dusk"],
          ].map(([id, pic, name], i) => (
            <Arrival key={id}>
              <Link href={"/portfolio/" + id} className="group block">
                <div
                  className={
                    "relative overflow-hidden " +
                    (i ? "aspect-[5/4] md:aspect-square" : "aspect-[5/4]")
                  }
                >
                  <Image
                    fill
                    className="object-cover motion-safe:transition-transform motion-safe:duration-700 group-hover:scale-105"
                    sizes="(min-width:768px) 50vw,100vw"
                    src={"/landing/" + pic + ".webp"}
                    alt=""
                  />
                </div>
                <h3 className="mt-4 flex items-center justify-between font-serif text-3xl">
                  {name}
                  <ArrowUpRight />
                </h3>
              </Link>
            </Arrival>
          ))}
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
          <h2 className={heading}>
            Before you <em>book</em>
          </h2>
          <p className="my-6 max-w-xs leading-7">
            Have a question about your venue, guest list or timings?
          </p>
          <Link
            className="inline-flex items-center gap-3 rounded-full border border-wine px-6 py-3 text-sm font-semibold text-wine hover:bg-wine hover:text-white"
            href="/contact"
          >
            Ask our team <ArrowUpRight size={16} />
          </Link>
        </div>
        <Questions landing />
      </section>
      <section className="relative isolate bg-ink py-24 text-ivory">
        <Image
          fill
          src="/landing/supper.webp"
          className="-z-10 object-cover opacity-30"
          alt=""
          sizes="100vw"
        />
        <div
          className={
            wrap + " flex flex-wrap items-center justify-between gap-8"
          }
        >
          <h2 className="font-serif text-5xl leading-none md:text-7xl">
            Have a date <em className="text-gold">in mind?</em>
          </h2>
          <Link
            className="inline-flex items-center gap-5 rounded-full bg-ivory px-7 py-4 font-semibold text-wine hover:bg-gold"
            href="/book"
          >
            Start a booking <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>
    </>
  );
}
