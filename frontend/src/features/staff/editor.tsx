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
  const [photo, pick] = useState(plan?.image ?? events[0].image);
  const [service, choose] = useState(plan?.service ?? "conference");
  const current = events.find((e) => e.image === photo)!;
  return (
    <form
      className="space-y-5"
      onSubmit={(ev) => {
        ev.preventDefault();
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
      <h2 className="text-2xl font-extrabold">
        {plan ? "Edit plan" : "New plan"}
      </h2>
      <label className="block font-semibold">
        Title
        <input
          name="name"
          maxLength={120}
          required
          defaultValue={plan?.name}
          className={fieldStyle}
        />
      </label>
      <label className="block font-semibold">
        URL ending
        <input
          name="id"
          pattern="[a-z0-9]+(-[a-z0-9]+)*"
          title="Use lowercase letters, digits and hyphens"
          readOnly={!!plan}
          placeholder="lagos-show"
          maxLength={80}
          defaultValue={plan?.id}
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
      <div className="flex flex-wrap gap-2">
        {services.map((s) => (
          <motion.button
            key={s.id}
            type="button"
            whileTap={{ scale: 0.96 }}
            aria-pressed={service === s.id}
            onClick={() => choose(s.id)}
            className="rounded-lg border p-3 text-sm font-bold aria-pressed:bg-black aria-pressed:text-white"
          >
            {s.name}
          </motion.button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-3">
        {events.map((e) => (
          <motion.button
            key={e.id}
            type="button"
            aria-pressed={photo === e.image}
            className="aria-pressed:ring-2 aria-pressed:ring-offset-2"
            onClick={() => pick(e.image)}
            whileTap={{ scale: 0.96 }}
          >
            <Photo id={e.image} alt={e.alt} className="aspect-video" />
          </motion.button>
        ))}
      </div>
      <label className="block font-semibold">
        Brief
        <textarea
          name="brief"
          required
          maxLength={800}
          className={fieldStyle}
          defaultValue={plan?.brief}
        />
      </label>
      {["Before", "During", "After"].map((name, i) => (
        <div key={name} className="grid gap-3 sm:grid-cols-[1fr_2fr]">
          <label className="font-semibold">
            Station {i + 1}
            <input
              name={"station" + i}
              required
              maxLength={100}
              className={fieldStyle}
              defaultValue={plan?.stations[i]}
            />
          </label>
          <label className="font-semibold">
            {name} the event
            <textarea
              name={"step" + i}
              required
              maxLength={1000}
              defaultValue={plan?.plan[i]}
              className={fieldStyle}
            />
          </label>
        </div>
      ))}
      <div className="flex flex-wrap gap-4">
        <Button
          value="draft"
          className="border bg-white text-black hover:bg-neutral-100"
        >
          {article?.published ? "Unpublish and save" : "Save draft"}
        </Button>
        <Button value="publish">Publish plan</Button>
      </div>
    </form>
  );
}
