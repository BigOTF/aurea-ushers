import { pageMetadata } from "@/utils/metadata";
export const metadata = pageMetadata(
  "/about",
  "About the agency | Auréa Ushers",
  "Meet the team behind Auréa Ushers and follow a shift from venue briefing to guest departures.",
);
import { wrap } from "@/components/layout/brand";
import { Action, Photo, sectionTitle } from "@/components/shared/editorial";
import { Arrival } from "@/features/home/showcase";
import { Crew } from "@/features/about/crew";
import Link from "next/link";

const process = [
  [
    "Before doors open",
    "We walk the venue with your team. Where do buses drop off delegates? Which entrance has step-free access? Where should a speaker go if the main hall is already live? The answers become our station plan.",
  ],
  [
    "During arrivals",
    "A floor lead watches the queue and stays in touch with the producer. If two buses arrive together, an usher can open another check-in lane while the info desk handles changes to the guest list.",
  ],
  [
    "After the programme",
    "As the audience leaves, ushers move from the aisles to exits and pickup points. We return guest lists to the organiser and share a short account of any unresolved enquiries or changes worth keeping for next time.",
  ],
];
export default function About() {
  return (
    <>
      <section className="grid bg-black bg-[url(/grain.png)] text-white lg:grid-cols-2">
        <div className="flex flex-col items-start justify-center px-[6vw] py-16 lg:pr-8 lg:py-24">
          <Arrival>
            <h1 className="text-[clamp(3.3rem,7.1vw,8.5rem)] leading-[.95] font-extrabold tracking-[-.065em]">
              The people
              <br />
              at the door<span className="text-neutral-400">.</span>
            </h1>
            <p className="mt-8 max-w-lg text-lg leading-8 text-neutral-300 md:text-xl">
              Auréa Ushers is an event staffing agency in Lagos. We’re the
              people checking names at the gate, walking speakers backstage and
              finding a seat for the last guest through the door.
            </p>
            <Link
              href="#crew"
              className="mt-9 inline-flex items-center gap-6 rounded-full bg-white px-6 py-4 font-bold text-black hover:bg-neutral-200"
            >
              Meet the team <span aria-hidden>↓</span>
            </Link>
          </Arrival>
        </div>
        <Photo
          priority
          id="staff/reception"
          alt="A smiling guest at a reception"
          className="min-h-[25rem] lg:min-h-[75svh] [&_img]:object-[25%_center]"
        />
      </section>
      <div className={wrap}>
        <Arrival>
          <section className="grid items-start gap-7 py-16 lg:grid-cols-[1fr_1.25fr] lg:gap-20 lg:py-24">
            <h2 className={sectionTitle + " lg:sticky lg:top-32"}>
              When a name is missing.
            </h2>
            <div className="space-y-5 leading-8 text-neutral-700">
              <p>
                A guest arrives at a conference in Victoria Island with a ticket
                on their phone. The name on the list belongs to the colleague
                who booked it. Behind them, a busload of delegates has just
                arrived. Who can approve the change, and who keeps the line
                moving?
              </p>
              <p>
                Those are the decisions we plan for. We agree on a clear process
                for exceptions, place an usher where guests first need
                directions and give the desk team a direct line to the person
                who can make a call.
              </p>
              <p>
                Our job is to give guests a clear next step and give organisers
                time to run the programme. That means understanding the venue,
                the audience and the moments when each entrance will be busiest.
              </p>
            </div>
          </section>
        </Arrival>
      </div>
      <section className="bg-black bg-[url(/grain.png)] py-20 text-white">
        <div className={wrap}>
          <h2 className={sectionTitle}>A shift with Auréa</h2>
          <div className="mt-14 space-y-14">
            {process.map(([h, p], i) => (
              <Arrival key={h}>
                <article className="grid items-center gap-7 border-t border-white/25 pt-10 md:grid-cols-2 md:gap-16">
                  <Photo
                    id={["staff/briefing", "staff/desk", "staff/live"][i]}
                    className={
                      "aspect-[1.6] rounded-2xl " +
                      (i === 1 ? "md:order-last" : "")
                    }
                  />
                  <div>
                    <span
                      aria-hidden
                      className="text-6xl font-extrabold tracking-tighter text-neutral-500"
                    >
                      0{i + 1}
                    </span>
                    <h3 className="my-5 text-3xl font-bold tracking-tight lg:text-5xl">
                      {h}
                    </h3>
                    <p className="max-w-lg text-lg leading-8 text-neutral-300">
                      {p}
                    </p>
                  </div>
                </article>
              </Arrival>
            ))}
          </div>
        </div>
      </section>
      <section id="crew" className={wrap + " scroll-mt-20 py-20 lg:py-28"}>
        <h2 className={sectionTitle}>Who does what on site?</h2>
        <Crew />
      </section>
      <div className="bg-neutral-100">
        <section
          className={wrap + " grid items-center gap-10 py-16 md:grid-cols-2"}
        >
          <div>
            <h2 className="text-4xl font-extrabold tracking-tight">
              Work with the agency
            </h2>
            <p className="my-5 max-w-md leading-7">
              Tell us when guests will arrive, what’s happening on stage and
              where you need support. We’ll help you decide which roles to
              cover.
            </p>
            <Action href="/services">Explore services</Action>
          </div>
          <div className="md:border-l md:border-neutral-300 md:pl-12">
            <h3 className="text-2xl font-bold">Interested in event work?</h3>
            <p className="my-4 max-w-md leading-7">
              We look for people who can listen carefully, explain directions
              clearly and stay calm when the schedule changes.
            </p>
            <Link href="/join" className="border-b pb-1 font-bold">
              Join our team ↗
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
