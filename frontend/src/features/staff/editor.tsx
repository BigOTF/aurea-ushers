import { MediaEditor } from "./media-editor";
import { useState } from "react";
import { motion } from "framer-motion";
import { events } from "@/data/events";
import { services } from "@/data/services";
import { Photo } from "@/components/shared/editorial";
import { fieldStyle } from "@/styles/forms";
import { Button } from "@/components/ui/button";
import type { Article, Change } from "@/types/management";
export function Editor({
  article,
  save,
}: {
  article?: Article;
  save: (change: Change) => void;
}) {
  const plan = article?.content;
  const [slug, setSlug] = useState(plan?.id ?? "");
  const [manual, setManual] = useState(!!plan);
  const [media, setMedia] = useState(plan?.media ?? []);
  const [busy, setBusy] = useState(false);
  const [photo, pick] = useState(plan?.image ?? events[0].image);
  const [service, choose] = useState(plan?.service ?? "conference");
  const current = events.find((e) => e.image === photo)!;
  return (
    <form
      className="space-y-7 rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-9 text-sm [&_input]:border-neutral-300 [&_textarea]:border-neutral-300 [&_textarea]:leading-6"
      onKeyDown={(ev) => {
        if (ev.key === "Enter" && ev.target instanceof HTMLInputElement)
          ev.preventDefault();
      }}
      onSubmit={(ev) => {
        ev.preventDefault();
        if (busy) return;
        const form = new FormData(ev.currentTarget),
          value = (name: string) => String(form.get(name) ?? "").trim();
        save({
          section: "portfolio",
          data: {
            id: value("id"),
            name: value("name"),
            area: value("area"),
            brief: value("brief"),
            image: photo,
            media,
            alt: current.alt,
            service,
            stations: [0, 1, 2].map((i) => value("station" + i)),
            plan: [0, 1, 2].map((i) => value("step" + i)),
            version: article?.version ?? 0,
            published:
              (ev.nativeEvent as SubmitEvent).submitter?.getAttribute(
                "value",
              ) === "publish",
          },
        });
      }}
    >
      <h2 className="border-b border-neutral-200 pb-5 text-2xl font-extrabold tracking-tight">
        {plan ? "Edit plan" : "New plan"}
      </h2>
      <label className="block font-semibold">
        Title
        <input
          name="name"
          onChange={(e) => {
            if (!manual)
              setSlug(
                e.target.value
                  .toLowerCase()
                  .normalize("NFD")
                  .replace(/[\u0300-\u036f]/g, "")
                  .replace(/[^a-z0-9]+/g, "-")
                  .slice(0, 80)
                  .replace(/^-|-$/g, ""),
              );
          }}
          maxLength={120}
          required
          defaultValue={plan?.name}
          className={fieldStyle}
        />
      </label>
      <div className="grid gap-4 xl:grid-cols-2">
        <label className="block font-semibold">
          URL ending
          <input
            name="id"
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            title="Use lowercase letters, digits and hyphens"
            readOnly={!!plan}
            placeholder="lagos-show"
            maxLength={80}
            value={slug}
            onChange={(e) => {
              setManual(true);
              setSlug(e.target.value);
            }}
            required
            className={fieldStyle}
          />
        </label>
        <label className="block font-semibold">
          Location
          <input
            name="area"
            maxLength={140}
            required
            defaultValue={plan?.area}
            className={fieldStyle}
          />
        </label>
      </div>
      <fieldset>
        <legend className="mb-3 font-bold">Service</legend>
        <div className="flex flex-wrap gap-2">
          {services.map((s) => (
            <motion.button
              key={s.id}
              type="button"
              whileTap={{ scale: 0.96 }}
              aria-pressed={service === s.id}
              onClick={() => choose(s.id)}
              className="rounded-lg border border-neutral-200 px-3 py-2 text-sm font-bold aria-pressed:bg-black aria-pressed:text-white"
            >
              {s.name}
            </motion.button>
          ))}
        </div>
      </fieldset>
      <MediaEditor
        items={media}
        change={setMedia}
        busy={busy}
        setBusy={setBusy}
      />
      {!media.length && (
        <fieldset>
          <legend className="mb-3 font-bold">Or choose a library cover</legend>
          <div className="grid grid-cols-3 gap-3">
            {events.map((e) => (
              <motion.button
                key={e.id}
                type="button"
                aria-pressed={photo === e.image}
                className="overflow-hidden rounded-lg opacity-65 hover:opacity-100 aria-pressed:opacity-100 aria-pressed:ring-2 aria-pressed:ring-offset-2"
                onClick={() => pick(e.image)}
                whileTap={{ scale: 0.96 }}
              >
                <Photo id={e.image} alt={e.alt} className="aspect-video" />
              </motion.button>
            ))}
          </div>
        </fieldset>
      )}
      <label className="block font-semibold">
        Brief
        <textarea
          name="brief"
          rows={4}
          placeholder="What does the organiser need from the team?"
          required
          maxLength={800}
          className={fieldStyle}
          defaultValue={plan?.brief}
        />
      </label>
      <fieldset className="rounded-xl bg-neutral-100 p-5">
        <h3 className="mb-4 text-lg font-bold">Staff positions</h3>
        <div className="grid gap-3 xl:grid-cols-3">
          {["Guest check-in", "VIP entrance", "Main hall"].map((example, i) => (
            <label key={example} className="font-semibold">
              Station {i + 1}
              <input
                name={"station" + i}
                required
                maxLength={100}
                placeholder={example}
                className={fieldStyle}
                defaultValue={plan?.stations[i]}
              />
            </label>
          ))}
        </div>
      </fieldset>
      <section>
        <h3 className="mb-5 text-lg font-bold">Event timeline</h3>
        {["Before", "During", "After"].map((name, i) => (
          <div key={name} className="relative flex gap-4 pb-5 last:pb-0">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-black text-xs font-bold text-white">
              0{i + 1}
            </span>
            {i < 2 && (
              <span className="absolute top-9 bottom-1 left-4 border-l border-neutral-200" />
            )}
            <label className="min-w-0 flex-1 pt-1 font-bold">
              {name} the event
              <textarea
                rows={3}
                name={"step" + i}
                required
                maxLength={1000}
                defaultValue={plan?.plan[i]}
                placeholder={
                  [
                    "Brief the team and check the guest list",
                    "Guide arrivals and manage seating",
                    "Direct guests to exits and return materials",
                  ][i]
                }
                className={fieldStyle}
              />
            </label>
          </div>
        ))}
      </section>
      <div className="sticky bottom-0 z-10 flex justify-end gap-2 max-sm:[&_button]:px-2 max-sm:[&_button]:text-xs max-sm:[&_button]:flex-1 border-t border-neutral-200 bg-white/95 py-4 backdrop-blur">
        <Button
          disabled={busy}
          value="draft"
          className="border bg-white text-black hover:bg-neutral-100"
        >
          {article?.published ? "Unpublish and save" : "Save draft"}
        </Button>
        <Button disabled={busy} value="publish">
          Publish plan
        </Button>
      </div>
    </form>
  );
}
