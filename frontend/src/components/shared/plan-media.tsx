import Image from "next/image";
import type { Plan, PlanMedia } from "@/types/management";
import { Play } from "lucide-react";
export function Media({
  item,
  staff = false,
  controls = false,
  contain = false,
}: {
  item: PlanMedia;
  staff?: boolean;
  controls?: boolean;
  contain?: boolean;
}) {
  const src = "/api/media/" + item.id + (staff ? "?staff" : "");
  const style =
    "absolute inset-0 size-full " +
    (contain ? "object-contain" : "object-cover");
  return item.mime.startsWith("video/") ? (
    <>
      <video
        playsInline
        muted={!controls}
        controls={controls}
        aria-label={item.alt}
        className={style}
        preload="metadata"
        src={src + "#t=0.1"}
      />
      {!controls && (
        <Play
          aria-hidden
          className="pointer-events-none absolute top-2 right-2 size-7 rounded-full bg-black/70 p-1.5 text-white"
        />
      )}
    </>
  ) : (
    <Image unoptimized fill alt={item.alt} className={style} src={src} />
  );
}
export function Cover({
  plan,
  staff = false,
  priority = false,
  className,
}: {
  plan: Plan;
  staff?: boolean;
  priority?: boolean;
  className: string;
}) {
  return (
    <div className={"relative overflow-hidden bg-neutral-900 " + className}>
      {plan.media?.[0] ? (
        <Media item={plan.media[0]} staff={staff} />
      ) : (
        <Image
          fill
          preload={priority}
          sizes="(max-width:768px) 100vw,50vw"
          src={"/" + plan.image + ".webp"}
          alt={plan.alt}
          className="object-cover grayscale motion-safe:transition-transform motion-safe:duration-700 group-hover:scale-105"
        />
      )}
    </div>
  );
}
