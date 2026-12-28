import { Hero, Testimonials } from "@/components/showcase";
import {
  Closing,
  Story,
  ServicesGrid,
  Process,
  sectionTitle,
  Photo,
} from "@/components/editorial";
import { Questions } from "@/components/questions";
import { Reveal } from "@/components/reveal";
import { label, wrap } from "@/components/brand";
import { events } from "@/lib/events";
import Link from "next/link";
export default function Home() {
  return (
    <>
      <Hero />
      <Reveal>
        <Story />
      </Reveal>
      <ServicesGrid />
      <Process />
      <section className={wrap + " pb-24"}>
        <p className={label}>Portfolio · Sample events</p>
        <h2 className={sectionTitle}>Inside the occasion</h2>
        <div className="grid gap-6 md:grid-cols-[1fr_1.25fr_1fr]">
          {events.map((e, i) => (
            <Link
              key={e.id}
              href={"/portfolio/" + e.id}
              className={i === 1 ? "md:-translate-y-4" : ""}
            >
              <Photo
                id={["circle", "conference", "table"][i]}
                className="aspect-[5/4]"
              />
              <h3 className="mt-4 font-serif text-3xl">{e.name}</h3>
              <p className="mt-2 text-sm leading-6">{e.brief}</p>
            </Link>
          ))}
        </div>
      </section>
      <Testimonials />
      <section className={wrap + " grid gap-8 py-20 lg:grid-cols-[2fr_3fr]"}>
        <div>
          <p className={label}>FAQ</p>
          <h2 className={sectionTitle}>Frequently asked questions</h2>
          <Link className="underline underline-offset-4" href="/faq">
            All questions
          </Link>
        </div>
        <Questions />
      </section>
      <Closing />
    </>
  );
}
