"use client";
import Image from "next/image";
import { useState, useRef } from "react";
import { Dialog } from "radix-ui";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Expand, X, Images } from "lucide-react";
import { Cover, Media } from "@/components/shared/plan-media";
import type { Plan } from "@/types/management";

export function Album({ event }: { event: Plan }) {
  const trigger = useRef<HTMLButtonElement | null>(null);
  const launch = (i: number, node: HTMLButtonElement) => {
    trigger.current = node;
    set(i);
  };
  const files = event.media ?? [];
  const total = files.length || 1;
  const [selected, set] = useState<number | null>(null);
  const [limit, show] = useState(9);
  const [filter, choose] = useState("All");
  const reduce = useReducedMotion();
  const video = (i: number) => files[i]?.mime.startsWith("video/");
  const entries = files
    .map((_, i) => i)
    .filter((i) => filter === "All" || (filter === "Videos") === video(i));
  const current = selected ?? 0;
  const order = entries.includes(current) ? entries : files.map((_, i) => i);
  const position = order.indexOf(current);
  const move = (step: number) =>
    set(order[(position + step + order.length) % order.length]);
  const control =
    "grid size-11 shrink-0 place-items-center rounded-full bg-white/15 hover:bg-white/30";
  const buttons =
    filter === "All" ? entries.slice(1, limit) : entries.slice(0, limit);
  const active = files[current];
  const mixed =
    files.some((_, i) => video(i)) && files.some((_, i) => !video(i));
  return (
    <>
      <button
        className="group relative block aspect-[5/4] w-full overflow-hidden rounded-2xl bg-neutral-950 md:aspect-[2.25] md:rounded-3xl"
        aria-label={video(0) ? "Play cover video" : "Enlarge photograph"}
        onClick={(e) => launch(0, e.currentTarget)}
      >
        <Cover plan={event} priority className="size-full" />
        <span className="absolute bottom-4 right-4 flex items-center gap-2 rounded-full bg-white px-4 py-3 text-sm font-bold shadow-md md:bottom-7 md:right-7">
          {total > 1 ? (
            <>
              <Images size={18} />
              View all {total}
            </>
          ) : (
            <>
              <Expand size={17} />
              {video(0) ? "Play video" : "Full size"}
            </>
          )}
        </span>
      </button>
      {total > 1 && (
        <section className="mt-6">
          {mixed && (
            <div className="mb-5 flex gap-1" aria-label="Filter event media">
              {["All", "Photos", "Videos"].map((f) => (
                <button
                  key={f}
                  aria-pressed={filter === f}
                  onClick={() => {
                    choose(f);
                    show(9);
                  }}
                  className="relative rounded-full px-5 py-3 text-sm font-bold aria-pressed:text-white"
                >
                  {filter === f && (
                    <motion.span
                      layoutId="album-filter"
                      className="absolute inset-0 rounded-full bg-black"
                    />
                  )}
                  <span className="relative">{f}</span>
                </button>
              ))}
            </div>
          )}
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-4">
            {buttons.map((i) => (
              <button
                key={files[i].id}
                aria-label={"Open " + files[i].alt}
                onClick={(e) => launch(i, e.currentTarget)}
                className="relative aspect-[4/3] overflow-hidden rounded-xl bg-neutral-900 transition-opacity hover:opacity-85"
              >
                <Media item={files[i]} />
              </button>
            ))}
          </div>
          {limit < entries.length && (
            <button
              className="mx-auto mt-6 block rounded-full border px-6 py-3 font-bold"
              onClick={() => show(limit + 8)}
            >
              Show more ({entries.length - limit})
            </button>
          )}
        </section>
      )}
      <Dialog.Root
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) set(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[90] bg-black/95" />
          <Dialog.Content
            onCloseAutoFocus={(e) => {
              e.preventDefault();
              trigger.current?.focus();
            }}
            aria-describedby={undefined}
            className="fixed inset-0 z-[91] m-auto flex h-[90dvh] w-[94%] max-w-6xl flex-col gap-3 text-white outline-none"
            onKeyDown={(e) => {
              if (e.target instanceof HTMLVideoElement) return;
              if (e.key === "ArrowRight") move(1);
              if (e.key === "ArrowLeft") move(-1);
            }}
          >
            <div className="flex items-center justify-between">
              <Dialog.Title className="truncate font-bold">
                {event.name}
              </Dialog.Title>
              <Dialog.Close aria-label="Close" className={control}>
                <X />
              </Dialog.Close>
            </div>
            <motion.div
              key={current}
              initial={{ opacity: reduce ? 1 : 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45 }}
              className="relative min-h-0 flex-1"
            >
              {active ? (
                <Media item={active} contain controls />
              ) : (
                <Image
                  fill
                  sizes="94vw"
                  src={"/" + event.image + ".webp"}
                  alt={event.alt}
                  className="size-full object-contain grayscale"
                />
              )}
            </motion.div>
            <div className="flex items-center justify-between gap-4">
              <p
                className="max-h-24 overflow-auto text-sm leading-6 wrap-anywhere"
                aria-live="polite"
              >
                {active?.alt ?? event.alt}
              </p>
              {order.length > 1 && (
                <div className="flex shrink-0 items-center gap-3 text-sm tabular-nums">
                  <button
                    aria-label="Previous"
                    className={control}
                    onClick={() => move(-1)}
                  >
                    <ArrowLeft />
                  </button>
                  {position + 1} / {order.length}
                  <button
                    aria-label="Next"
                    className={control}
                    onClick={() => move(1)}
                  >
                    <ArrowRight />
                  </button>
                </div>
              )}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
