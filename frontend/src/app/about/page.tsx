import { Intro } from "@/components/intro";
import { wrap } from "@/components/brand";
import Image from "next/image";
import Link from "next/link";
export default function About() {
  return (
    <>
      <Intro eyebrow="About Auréa" heading="Hospitality starts at the door.">
        Auréa began with a question. How can a host spend more time with the
        people they invited? Our answer is a team that knows the room before the
        first guest steps inside.
      </Intro>
      <section
        className={wrap + " mb-24 grid items-center gap-12 lg:grid-cols-2"}
      >
        <Image
          width={1536}
          height={1024}
          src="/wedding.webp"
          alt="Illustration of the welcome team in formal burgundy attire"
        />
        <div className="space-y-6 leading-7">
          <h2 className="font-serif text-5xl">Meet the team</h2>
          <p>
            Our floor lead walks the venue with your planner, checks accessible
            routes and briefs the team. Reception ushers learn names and seating
            arrangements. Floor ushers stay close enough to help without
            interrupting a conversation.
          </p>
          <p>
            Discretion means keeping a guest list private. Care means knowing
            which entrance saves an older guest a long walk. Those details guide
            our work in Lagos.
          </p>
          <Link href="/join" className="inline-block border-b">
            Join our team
          </Link>
        </div>
      </section>
    </>
  );
}
