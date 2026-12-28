import { events } from "@/lib/events";
import { Intro } from "@/components/intro";
import { wrap } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Expand } from "lucide-react";
export const generateStaticParams = () => events.map(({ id }) => ({ id }));
export default async function EventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const event = events.find((e) => e.id === id);
  if (!event) notFound();
  const photo = (
    <Image
      width={1536}
      height={1024}
      src={"/" + id + ".webp"}
      alt={event.alt}
      className="max-h-[72svh] w-full object-contain"
    />
  );
  return (
    <>
      <Intro
        eyebrow="Sample event · AI-generated photograph"
        heading={event.name}
      >
        {event.brief}
      </Intro>
      <div className={wrap + " mb-24"}>
        <div className="grid items-center gap-10 lg:grid-cols-[3fr_2fr]">
          <Modal
            wide
            title={event.name}
            trigger={
              <button className="relative" aria-label="Enlarge photograph">
                {photo}
                <Expand
                  className="absolute bottom-4 right-4 bg-ivory p-2"
                  size={40}
                />
              </button>
            }
          >
            {photo}
          </Modal>
          <div>
            <h2 className="font-serif text-4xl">The floor plan</h2>
            <p className="my-6 leading-8">{event.plan}</p>
            <Button asChild>
              <Link href={"/book?service=" + id}>Plan a similar event</Link>
            </Button>
          </div>
        </div>
        <h2 className="mb-5 mt-16 font-serif text-4xl">More studies</h2>
        <div className="flex flex-wrap gap-8">
          {events
            .filter((e) => e !== event)
            .map((e) => (
              <Link
                className="underline underline-offset-4"
                key={e.id}
                href={"/portfolio/" + e.id}
              >
                {e.name}
              </Link>
            ))}
        </div>
      </div>
    </>
  );
}
