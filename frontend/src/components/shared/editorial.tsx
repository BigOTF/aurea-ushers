import { ScrollPhoto } from "./scroll-photo";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
export const sectionTitle =
  "text-4xl font-extrabold leading-[1.05] tracking-[-.045em] text-balance md:text-5xl lg:text-6xl";
export function Photo({
  id,
  alt = "",
  className = "",
  priority = false,
}: {
  id: string;
  alt?: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <ScrollPhoto className={"bg-neutral-200 " + className}>
      <Image
        fill
        preload={priority}
        src={"/" + id + ".webp"}
        alt={alt}
        sizes="(min-width:1024px) 60vw,100vw"
        className="object-cover grayscale motion-safe:transition-transform motion-safe:duration-1000 group-hover:scale-105"
      />
    </ScrollPhoto>
  );
}
export function Action({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-5 rounded-full bg-black px-5 py-4 text-sm font-bold text-white hover:bg-neutral-700"
    >
      {children}
      <ArrowUpRight size={17} />
    </Link>
  );
}
