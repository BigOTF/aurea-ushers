import { wrap, title } from "@/components/layout/brand";
import { ScrollPhoto } from "@/components/shared/scroll-photo";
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
    <section className="relative isolate mb-12 overflow-hidden bg-neutral-100 text-black lg:mb-20">
      <ScrollPhoto className="aspect-[2.6] lg:absolute! lg:inset-y-0 lg:right-0 lg:w-[44%] lg:aspect-auto">
        <Image
          fill
          sizes="100vw"
          className="object-cover grayscale object-[center_42%]"
          alt=""
          src={"/" + image + ".webp"}
        />
      </ScrollPhoto>
      <div className={wrap + " py-9 lg:py-16"}>
        <h1
          className={
            title +
            " text-balance lg:max-w-[52%] lg:text-[clamp(3rem,5.6vw,6rem)]!"
          }
        >
          {heading}
        </h1>
        {children && (
          <div className="mt-5 max-w-lg leading-7 text-neutral-700 lg:max-w-[47%]">
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
