import { wrap, title } from "@/components/layout/brand";
import Image from "next/image";
export function Intro({
  image,
  heading,
  children,
}: {
  image: string;
  heading: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative isolate mb-14 overflow-hidden bg-black text-white">
      <Image
        fill
        sizes="100vw"
        className="absolute -z-20 object-cover grayscale object-[center_42%]"
        alt=""
        src={"/" + image + ".webp"}
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-black/85 via-black/60 to-black/25" />
      <div className={wrap + " py-14 md:py-20"}>
        <h1 className={title + " max-w-3xl"}>{heading}</h1>
        {children && <div className="mt-6 max-w-xl leading-7">{children}</div>}
      </div>
    </section>
  );
}
