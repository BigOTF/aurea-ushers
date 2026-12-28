import { Intro } from "@/components/intro";
import { Story, Closing, Photo, sectionTitle } from "@/components/editorial";
import { wrap, label } from "@/components/brand";
import Link from "next/link";
export default function About() {
  return (
    <>
      <Intro eyebrow="About Auréa" heading="Hospitality starts at the door.">
        A Lagos ushering agency for hosts who want to spend the occasion with
        their guests.
      </Intro>
      <Story about />
      <section className="bg-black py-20 text-white">
        <div className={wrap}>
          <p className={label + " text-white"}>Our standards</p>
          <h2 className="mt-4 mb-12 font-bold text-5xl">What we practise</h2>
          <div className="grid gap-10 md:grid-cols-3">
            {[
              [
                "Discretion",
                "Guest lists stay at the desk. When a name is missing, we take the conversation aside and check with your planner.",
              ],
              [
                "Inclusion",
                "We check the step-free route, locate quieter seating and find space for families with pushchairs.",
              ],
              [
                "Preparation",
                "We walk every route before doors open, agree on hand signals and keep a second seating plan close by.",
              ],
            ].map(([h, p]) => (
              <article key={h} className="border-t border-white/40 pt-5">
                <h3 className="mb-4 font-bold text-4xl italic text-white">
                  {h}
                </h3>
                <p className="leading-7">{p}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section
        className={wrap + " grid items-center gap-14 py-24 lg:grid-cols-2"}
      >
        <div>
          <p className={label}>The team</p>
          <h2 className={sectionTitle}>Who’s on the floor?</h2>
          {[
            [
              "Floor lead",
              "Your point of contact for timing changes, seating issues and coordination with vendors.",
            ],
            [
              "Reception ushers",
              "The first faces at the entrance, ready with guest lists, badges and directions.",
            ],
            [
              "Guest escorts",
              "The team inside the room, guiding arrivals to their seats and assisting guests between sessions.",
            ],
          ].map(([h, p]) => (
            <div key={h} className="my-6 border-t border-black/20 pt-4">
              <h3 className="font-bold text-3xl">{h}</h3>
              <p className="mt-2 leading-7">{p}</p>
            </div>
          ))}
          <Link className="border-b pb-1 font-semibold text-black" href="/join">
            Join our team ↗
          </Link>
        </div>
        <Photo
          id="planning"
          className="aspect-[4/5]"
          alt="An event planning discussion around a table"
        />
      </section>
      <Closing />
    </>
  );
}
