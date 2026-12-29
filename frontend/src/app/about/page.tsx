import { wrap, title } from "@/components/layout/brand";
import { Action, Photo, sectionTitle } from "@/components/shared/editorial";
import { Arrival } from "@/features/home/showcase";
import { Crew } from "@/features/about/crew";
import Link from "next/link";
export const metadata = { title: "About the agency | Auréa Ushers" };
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
      <div className={wrap + " pt-12 lg:pt-16"}>
        <div className="mb-10 grid items-end gap-7 lg:grid-cols-[1.35fr_1fr]">
          <h1 className={title + " lg:text-[clamp(3.25rem,5.45vw,5.35rem)]!"}>
            The people who
            <br className="hidden sm:block" /> welcome yours.
          </h1>
          <p className="max-w-xl text-lg leading-8 text-neutral-700">
            Auréa is a Lagos event staffing agency. We work with producers,
            brand teams and independent planners to run registration, manage
            seating and look after guests on site.
          </p>
        </div>
        <Photo
          priority
          id="staff/crowd"
          alt="A group of attendees at a Nigerian tech gathering"
          className="aspect-[4/3] rounded-3xl md:aspect-[2.4]"
        />
        <Arrival>
          <section className="grid items-start gap-7 py-16 lg:grid-cols-[1fr_1.25fr] lg:gap-20 lg:py-24">
            <h2 className={sectionTitle + " lg:sticky lg:top-32"}>
              First impressions start at the door.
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
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {process.map(([h, p], i) => (
              <Arrival key={h}>
                <article className="border-t border-white/40 pt-6">
                  <span className="text-5xl font-extrabold tracking-tight text-neutral-400">
                    0{i + 1}
                  </span>
                  <h3 className="mt-6 mb-4 text-2xl font-bold tracking-tight">
                    {h}
                  </h3>
                  <p className="leading-7 text-neutral-300">{p}</p>
                </article>
              </Arrival>
            ))}
          </div>
        </div>
      </section>
      <section className={wrap + " py-20 lg:py-28"}>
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
