import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { title, wrap, label } from "@/components/brand";
import { Reveal } from "@/components/reveal";
export default function Home() {
  return (
    <>
      <section className="grid bg-wine text-ivory lg:grid-cols-[43%_57%]">
        <div className="relative min-h-[41svh] lg:order-last lg:min-h-[min(79svh,820px)]">
          <Image
            preload
            fill
            sizes="(min-width:1024px) 57vw,100vw"
            src="/wedding.webp"
            alt="Three ushers in burgundy and champagne at a floral wedding entrance"
            className="object-cover object-[60%_18%]"
          />
        </div>
        <div className="self-center px-6 py-12 sm:px-10 lg:pl-[max(4rem,calc((100vw-72rem)/2))] lg:py-24">
          <p className={label + " flex items-center gap-4 text-gold"}>
            <span className="w-9 border-t" />
            Event ushers · Lagos
          </p>
          <h1 className="my-7 font-serif text-[clamp(3.6rem,6.4vw,7.5rem)] leading-[.95] tracking-tight">
            Grace in
            <br />
            <em className="text-gold">Every Detail.</em>
          </h1>
          <p className="max-w-sm leading-7 text-ivory/90">
            From the first welcome to the final farewell, our ushers guide your
            guests through weddings, conferences and private dinners.
          </p>
          <Button asChild className="mt-9 bg-ivory text-wine hover:bg-gold">
            <Link href="/book">
              Plan your event <ArrowUpRight size={18} />
            </Link>
          </Button>
        </div>
      </section>
      <section className={wrap + " grid gap-8 py-20 md:grid-cols-2 lg:py-32"}>
        <div>
          <p className={label + " mb-6 text-wine"}>Our approach</p>
          <h2 className={title}>A room where everyone belongs.</h2>
        </div>
        <div className="self-end text-lg leading-8">
          <p>
            Who greets your grandparents at the door? Who finds a seat for a
            late arrival? We plan those moments with you so your guests always
            know where to go.
          </p>
          <Link
            href="/services"
            className="mt-6 inline-flex items-center gap-2 border-b text-base text-wine"
          >
            Explore our services <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
      <Reveal>
        <section className={wrap + " pb-24"}>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-5 border-t border-ink/20 pt-10">
            <h2 className="font-serif text-5xl">Event studies</h2>
            <Link className="underline underline-offset-4" href="/portfolio">
              View portfolio
            </Link>
          </div>
          <div className="grid gap-8 md:grid-cols-[3fr_2fr]">
            {[
              ["dinner", "Dinner at dusk"],
              ["conference", "The leadership forum"],
            ].map(([id, name]) => (
              <Link key={id} href={"/portfolio/" + id}>
                <Image
                  src={"/" + id + ".webp"}
                  width={1536}
                  height={1024}
                  alt=""
                  className="w-full"
                />
                <h3 className="mt-4 font-serif text-3xl">{name}</h3>
              </Link>
            ))}
          </div>
          <p className="mt-6 text-sm">
            Illustrative concepts with AI-generated photography.
          </p>
        </section>
      </Reveal>
    </>
  );
}
