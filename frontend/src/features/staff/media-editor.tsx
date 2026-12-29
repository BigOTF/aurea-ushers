import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { ImagePlus, Trash2, UploadCloud } from "lucide-react";
import type { PlanMedia } from "@/types/management";
import { Media } from "@/components/shared/plan-media";
const chunk = 3 * 1024 * 1024;
async function upload(file: File, progress: (value: number) => void) {
  const id = crypto.randomUUID();
  let mime = "";
  for (let offset = 0; offset < file.size; offset += chunk) {
    const send = () =>
      fetch("/api/media/" + id + "?staff", {
        method: "PUT",
        body: file.slice(offset, offset + chunk),
        headers: {
          "Content-Type": "application/octet-stream",
          "X-File-Size": String(file.size),
          "X-Offset": String(offset),
        },
      });
    let res = await send();
    if (res.status === 429) {
      progress(-1);
      await new Promise((resolve) => setTimeout(resolve, 61000));
      res = await send();
    }
    if (!res.ok)
      throw Error(
        res.status === 422
          ? "Unsupported file. Choose a JPEG, PNG, WebP, MP4 or WebM file."
          : res.status === 401
            ? "Please sign in again."
            : "Upload failed. Check your connection and try again.",
      );
    mime = (await res.json()).mime;
    progress(Math.min(100, Math.round((100 * (offset + chunk)) / file.size)));
  }
  return {
    id,
    mime,
    alt: file.name
      .replace(/\.[^.]+$/, "")
      .replaceAll(/[-_]+/g, " ")
      .trim()
      .slice(0, 240),
  };
}
export function MediaEditor({
  items,
  change,
  busy,
  setBusy,
}: {
  items: PlanMedia[];
  change: (items: PlanMedia[]) => void;
  busy: boolean;
  setBusy: (busy: boolean) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [start, jump] = useState(0);
  const offset = Math.min(
    start,
    Math.floor(Math.max(0, items.length - 1) / 8) * 8,
  );
  const [progress, set] = useState(0);
  const [message, report] = useState("");
  const [error, fail] = useState("");
  async function add(files: File[]) {
    if (busy || !files.length) return;
    fail("");
    const next = items.slice();
    setBusy(true);
    try {
      for (const file of files) {
        if (
          ![
            "image/jpeg",
            "image/webp",
            "image/png",
            "video/mp4",
            "video/webm",
          ].includes(file.type) ||
          !file.size ||
          file.size > (file.type.startsWith("image") ? chunk : 8 * chunk)
        )
          throw Error(file.name + " is empty, unsupported or too large.");
        set(0);
        report(
          "Uploading " +
            (next.length - items.length + 1) +
            " of " +
            files.length +
            " · " +
            file.name,
        );
        next.push(await upload(file, set));
        change([...next]);
        jump(Math.floor((next.length - 1) / 8) * 8);
      }
    } catch (e) {
      fail(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
      report("");
    }
  }
  return (
    <section className="space-y-4">
      <div className="flex justify-between">
        <h3 className="text-lg font-bold">Photos & videos</h3>
        <span className="text-neutral-500">{items.length} files</span>
      </div>
      <input
        ref={input}
        type="file"
        multiple
        className="hidden"
        aria-label="Upload photos and videos"
        accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
        onChange={(ev) => {
          void add(Array.from(ev.target.files ?? []));
          ev.target.value = "";
        }}
      />
      <button
        type="button"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void add(Array.from(e.dataTransfer.files));
        }}
        disabled={busy}
        onClick={() => input.current?.click()}
        className="flex w-full flex-col items-center gap-2 rounded-2xl border border-dashed border-neutral-400 bg-neutral-50 px-3 py-7 text-center hover:border-black hover:bg-neutral-100"
      >
        <UploadCloud size={26} />
        <strong className="wrap-anywhere">
          {busy
            ? progress < 0
              ? "Upload paused. Resuming in a minute…"
              : message
            : "Drop files here or choose files"}
        </strong>
        <span className="text-xs text-neutral-600">
          JPG, PNG, WebP up to 3 MB · MP4, WebM up to 24 MB
        </span>
        {busy && (
          <motion.span
            className="h-1 rounded-full bg-black"
            animate={{ width: Math.max(progress, 0) + "%" }}
          />
        )}
      </button>
      {error && (
        <p role="alert" className="text-red-800">
          {error}
        </p>
      )}
      {items.length > 8 && (
        <div className="flex items-center justify-between tabular-nums">
          <button
            type="button"
            className="rounded-lg border p-3 font-bold disabled:opacity-40"
            disabled={!offset || busy}
            onClick={() => jump(offset - 8)}
          >
            Previous
          </button>
          <span>
            {offset + 1}–{Math.min(offset + 8, items.length)} of {items.length}
          </span>
          <button
            type="button"
            className="rounded-lg border p-3 font-bold disabled:opacity-40"
            disabled={busy || offset + 8 >= items.length}
            onClick={() => jump(offset + 8)}
          >
            Next
          </button>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {items.slice(offset, offset + 8).map((item, i) => (
          <motion.div
            layout
            key={item.id}
            className="min-w-0 rounded-2xl border border-neutral-200 p-3"
          >
            <div className="relative aspect-video overflow-hidden rounded-xl bg-black">
              <Media staff item={item} controls contain />
            </div>
            <div className="my-3 flex items-center justify-between">
              {offset + i === 0 ? (
                <strong className="rounded-full bg-black px-3 py-1.5 text-xs text-white">
                  Cover
                </strong>
              ) : (
                <button
                  disabled={busy}
                  type="button"
                  className="flex items-center gap-1 text-xs font-bold"
                  onClick={() => {
                    change([item, ...items.filter((m) => m !== item)]);
                    jump(0);
                  }}
                >
                  <ImagePlus size={15} />
                  Make cover
                </button>
              )}
              <button
                type="button"
                className="p-2 hover:text-red-700"
                disabled={busy}
                aria-label={"Remove " + item.alt}
                onClick={() => change(items.filter((m) => m !== item))}
              >
                <Trash2 size={16} />
              </button>
            </div>
            <label className="block text-xs font-bold">
              Description
              <input
                required
                maxLength={240}
                disabled={busy}
                value={item.alt}
                onChange={(e) =>
                  change(
                    items.map((m) =>
                      m === item ? { ...m, alt: e.target.value } : m,
                    ),
                  )
                }
                className="mt-2 block w-full rounded-lg border p-3 text-sm font-normal"
              />
            </label>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
