import { Photo, Process, Closing } from "@/components/editorial";
import { Intro } from "@/components/intro";
import { wrap } from "@/components/brand";
import { services } from "@/lib/services";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
export default function Services() {
  return (
    <>
      <Intro eyebrow="Services" heading="How we host your guests">
        Choose a starting point for your event. You can add special requests
        when you plan your booking.
      </Intro>
      <div className={wrap + " mb-24"}>
        {services.map((s, i) => (
          <article
            id={s.id}
            key={s.id}
            className="grid items-center gap-5 border-t border-black/25 py-10 lg:grid-cols-[2fr_3fr] lg:gap-16"
          >
            <Photo
              id={["wedding", "conference", "dinner", "venue"][i]}
              className={"aspect-[3/2] " + (i % 2 ? "lg:order-last" : "")}
            />
            <div className="space-y-5">
              <span className="text-sm text-black">0{i + 1}</span>
              <h2 className="font-bold text-4xl">{s.name}</h2>
              <p className="leading-7">{s.copy}</p>
              <Link
                aria-label={"Book " + s.name}
                className="flex items-center gap-2 font-semibold text-black lg:justify-self-end"
                href={"/book?service=" + s.id}
              >
                Book service <ArrowUpRight size={18} />
              </Link>
            </div>
          </article>
        ))}
      </div>
      <Process />
      <Closing />
    </>
  );
}
