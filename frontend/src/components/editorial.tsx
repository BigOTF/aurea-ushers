import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Flower2, Landmark, Martini, Crown } from "lucide-react";
import { services } from "@/lib/services";
import { wrap, label } from "./brand";
import { Button } from "./ui/button";
export const sectionTitle =
  "mt-4 mb-6 font-bold text-5xl leading-[1.02] tracking-tight text-black md:text-6xl";
export function Photo({
  id,
  alt = "",
  className = "",
}: {
  id: string;
  alt?: string;
  className?: string;
}) {
  return (
    <div className={"relative overflow-hidden " + className}>
      <Image
        fill
        src={"/" + id + ".webp"}
        alt={alt}
        sizes="(min-width:1024px) 45vw,100vw"
        className="object-cover grayscale"
      />
    </div>
  );
}
export function Story({ about = false }: { about?: boolean }) {
  return (
    <section
      className={
        wrap +
        " grid items-center gap-14 py-20 lg:grid-cols-2 lg:gap-24 lg:py-28"
      }
    >
      <div className="relative pb-10">
        <Photo
          id={about ? "circle" : "bridal"}
          alt="Bridal party getting ready together"
          className="aspect-[4/5] w-[82%]"
        />
        <Photo
          id={about ? "table" : "roses"}
          className="absolute! right-0 bottom-0 aspect-[4/5] w-[41%] border-8 border-white"
        />
      </div>
      <div>
        <p className={label + " text-black"}>
          {about ? "Our philosophy" : "Meet Auréa"}
        </p>
        <h2 className={sectionTitle}>
          {about
            ? "The welcome begins before the doors open."
            : "A familiar face in a room full of strangers."}
        </h2>
        <p className="mb-5 leading-8">
          {about
            ? "Picture two families arriving at a reception through different entrances. Both have relatives who need a seat close to the aisle. A seating chart only tells half the story. We ask your planner who needs a little extra help and decide who will meet them."
            : "Your guests have dressed for the occasion, crossed Lagos traffic and finally reached the venue. A warm greeting and a clear route to their table can change the way the whole evening feels."}
        </p>
        <p className="mb-8 leading-8">
          {about
            ? "That is why our briefing covers everything from the walk from the car park to the timing of the last shuttle home."
            : "We work alongside your planner, learn the guest list and walk the venue so you can spend the day with the people you invited."}
        </p>
        <Link
          href={about ? "/services" : "/about"}
          className="inline-flex items-center gap-4 border-b pb-2 font-semibold text-black"
        >
          {about ? "Explore our services" : "Get to know us"}
          <ArrowUpRight size={18} />
        </Link>
      </div>
    </section>
  );
}
export function ServicesGrid() {
  return (
    <section className="bg-neutral-100 py-20">
      <div className={wrap}>
        <p className={label}>Our services</p>
        <h2 className={sectionTitle}>Who are you hosting?</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s, i) => {
            const Icon = [Flower2, Landmark, Martini, Crown][i];
            return (
              <Link
                key={s.id}
                href={"/services#" + s.id}
                className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden bg-black p-6 text-white"
              >
                <Image
                  src={"/" + [s.id === "vip" ? "venue" : s.id] + ".webp"}
                  fill
                  sizes="(min-width:1024px) 25vw,100vw"
                  className="object-cover grayscale motion-safe:transition-transform motion-safe:duration-700 group-hover:scale-105"
                  alt=""
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/90 to-transparent" />
                <Icon className="relative text-white" />
                <h3 className="relative mt-3 font-bold text-3xl">{s.name}</h3>
                <ArrowUpRight
                  size={20}
                  className="absolute top-4 right-4 rounded-full bg-black p-2 text-white size-10"
                />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
export function Process() {
  return (
    <section className={wrap + " py-20 lg:py-28"}>
      <p className={label}>How it works</p>
      <h2 className={sectionTitle}>From enquiry to arrival</h2>
      <div className="mt-12 grid gap-8 md:grid-cols-3">
        {[
          [
            "Share your plans",
            "Tell us the date, venue and guest count. Flag any special entrances or seating needs.",
          ],
          [
            "Meet your floor lead",
            "Review the staffing proposal, agree on attire and walk through the order of events together.",
          ],
          [
            "Welcome your guests",
            "Your lead briefs the ushers, checks each station and stays in touch with the planner throughout the event.",
          ],
        ].map(([h, p], i) => (
          <div key={h} className="border-t border-black/30 pt-5">
            <span className="font-bold text-3xl italic text-black">
              0{i + 1}.
            </span>
            <h3 className="my-3 text-3xl font-semibold">{h}</h3>
            <p className="leading-7">{p}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
export function Closing() {
  return (
    <section className="relative isolate bg-black px-6 py-24 text-center text-white">
      <Image
        fill
        src="/dinner.webp"
        alt=""
        sizes="100vw"
        className="absolute -z-10 object-cover grayscale opacity-30"
      />
      <p className={label + " text-white"}>Your invitation</p>
      <h2 className="mx-auto my-8 max-w-3xl font-bold text-5xl leading-none md:text-7xl">
        Let’s plan your welcome.
      </h2>
      <Button asChild className="bg-white text-black hover:bg-neutral-200">
        <Link href="/book">
          Start a booking <ArrowUpRight size={17} />
        </Link>
      </Button>
    </section>
  );
}
