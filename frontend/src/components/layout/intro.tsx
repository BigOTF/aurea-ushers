import { wrap, title, label } from "@/components/layout/brand";
import Image from "next/image";
const images: Record<string, string> = {
  "About Auréa": "staff/briefing",
  Services: "staff/stage",
  Portfolio: "staff/live",
  FAQ: "staff/desk",
  Contact: "staff/reception",
  "Join our team": "planning",
  "Booking preview": "staff/crowd",
};
export function Intro({
  eyebrow,
  heading,
  children,
}: {
  eyebrow: string;
  heading: string;
  children?: React.ReactNode;
}) {
  const compact = eyebrow === "Booking preview";
  return (
    <section className="relative isolate mb-14 overflow-hidden bg-black text-white">
      <Image
        fill
        sizes="100vw"
        className="absolute -z-20 object-cover grayscale object-[center_42%]"
        alt=""
        src={"/" + (images[eyebrow] ?? "staff/desk") + ".webp"}
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-black/85 via-black/60 to-black/25" />
      <div className={wrap + (compact ? " py-12" : " py-20 md:py-28")}>
        <p className={label + " flex items-center gap-4 text-white"}>
          <span className="w-9 border-t" />
          {eyebrow}
        </p>
        <h1 className={title + " mt-5 max-w-3xl"}>{heading}</h1>
        {children && <div className="mt-6 max-w-xl leading-7">{children}</div>}
      </div>
    </section>
  );
}
