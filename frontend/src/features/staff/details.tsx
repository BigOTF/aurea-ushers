import { ContactDetails } from "./contact-details";
import { Changes } from "./changes";
import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Plus, Minus, CalendarDays, MapPin, Users } from "lucide-react";
import { serviceById } from "@/data/services";
import { Button } from "@/components/ui/button";
import { fieldStyle } from "@/styles/forms";
import type { Overview, Enquiry, Run } from "@/types/operations";
import { active, busy, money, displayTime } from "@/utils/shifts";
export function AddUsher({ run }: { run: Run }) {
  return (
    <form
      className="flex items-end gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        run({
          action: "add",
          name: String(new FormData(form).get("name")).trim(),
        });
      }}
    >
      <label className="min-w-0 flex-1 text-sm font-bold">
        Usher’s full name
        <input
          required
          name="name"
          minLength={2}
          maxLength={100}
          className={fieldStyle}
        />
      </label>
      <Button className="h-12 px-4">Add usher</Button>
    </form>
  );
}
export function Details({
  item: e,
  run,
  data,
  now,
}: {
  item: Enquiry;
  run: Run;
  data: Overview;
  now: number;
}) {
  const [accepted, setAccepted] = useState(false);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [review, setReview] = useState(false);
  const p = e.payload,
    reference = e.reference;
  const kobo = Math.round(Number(amount) * 100);
  const upcoming =
    e.status !== "cancelled" && !!e.start && Date.parse(e.start) > now;
  const staffed = active(e, now);
  return (
    <div className="space-y-6 wrap-anywhere">
      <header>
        <h2 className="text-2xl font-extrabold tracking-tight">{p.name}</h2>
        <ContactDetails email={p.email} phone={p.phone} />
      </header>
      {e.kind === "contacts" ? (
        <>
          <p className="whitespace-pre-wrap leading-7">{p.message}</p>
          {e.reviewed ? (
            <p>Reviewed {displayTime(e.reviewed)}</p>
          ) : (
            <Button onClick={() => run({ action: "review", reference })}>
              Mark reviewed
            </Button>
          )}
        </>
      ) : (
        <>
          <div className="space-y-2 rounded-xl border border-neutral-200 bg-neutral-50 p-5 text-sm leading-6 [&>p]:flex [&>p]:gap-2 [&_svg]:mt-1 [&_svg]:shrink-0">
            <h3 className="font-extrabold">{serviceById(p.service)?.name}</h3>
            <p>
              <CalendarDays size={16} />
              {displayTime(e.start!)} – {displayTime(e.end!)}
            </p>
            <p>
              <MapPin size={16} />
              {p.venue}
            </p>
            <p className="mt-3 font-semibold">
              <Users size={16} />
              {p.guests} guests · {p.ushers} ushers
            </p>
            {p.dress && <p>Dress code · {p.dress}</p>}
            {p.notes && <p className="whitespace-pre-wrap">{p.notes}</p>}
          </div>
          {e.reply && (
            <aside className="space-y-2 rounded-xl bg-black p-5 text-white">
              <h3 className="text-lg font-bold">
                {e.reply === "countered"
                  ? "Counteroffer · " + money(e.counter!)
                  : e.reply === "accepted"
                    ? "Quote accepted"
                    : "Quote declined"}
              </h3>
              {e.clientNote && (
                <p className="whitespace-pre-wrap">{e.clientNote}</p>
              )}
              {e.repliedAt && (
                <p className="text-sm text-neutral-300">
                  {displayTime(e.repliedAt)}
                </p>
              )}
            </aside>
          )}
          {e.delivery && (
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <span>
                {e.kobo ? "Quote" : "Reference"} email · {e.delivery}
              </span>
              {upcoming && e.status === "quoted" && (
                <button
                  type="button"
                  className="font-bold underline underline-offset-4"
                  onClick={() => run({ action: "resend", reference })}
                >
                  Resend quote
                </button>
              )}
            </div>
          )}
          {e.kobo && (
            <section>
              <h3 className="text-2xl font-bold">{money(e.kobo)}</h3>
              <p className="whitespace-pre-wrap">{e.note}</p>
            </section>
          )}
          {e.status === "cancelled" && <p>Cancelled · {e.reason}</p>}
          {upcoming &&
            ["requested", "quoted", "held", "confirmed"].includes(e.status) && (
              <Changes key={e.revision} item={e} run={run} />
            )}
          {!upcoming && e.status !== "cancelled" && (
            <p>This shift has started or ended.</p>
          )}
          {upcoming && e.status === "requested" && (
            <form
              className="space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                if (!review) {
                  setReview(true);
                  return;
                }
                run({ action: "quote", reference, kobo, note });
              }}
            >
              {review ? (
                <>
                  <h3 className="text-2xl font-bold">{money(String(kobo))}</h3>
                  <p className="whitespace-pre-wrap">{note}</p>
                  <p className="text-sm">
                    Saving queues an email with the event details, total and
                    note. It does not reserve staff.
                  </p>
                  <button
                    type="button"
                    className="mr-6 underline"
                    onClick={() => setReview(false)}
                  >
                    Edit
                  </button>
                </>
              ) : (
                <>
                  <label className="block text-sm font-bold">
                    {e.reply === "countered"
                      ? "Revised quote (₦)"
                      : "Quote amount (₦)"}
                    <input
                      className={fieldStyle}
                      type="number"
                      min=".01"
                      max="9999999999.99"
                      step=".01"
                      required
                      value={amount}
                      onChange={(ev) => setAmount(ev.target.value)}
                    />
                  </label>
                  <label className="block text-sm font-bold">
                    Note to client (optional)
                    <textarea
                      rows={3}
                      maxLength={1000}
                      value={note}
                      onChange={(ev) => setNote(ev.target.value)}
                      className={fieldStyle}
                    />
                  </label>
                </>
              )}
              <Button>{review ? "Save quote" : "Review quote"}</Button>
            </form>
          )}
          {upcoming && e.status === "quoted" && (
            <section className="space-y-4">
              <motion.button
                type="button"
                role="checkbox"
                aria-checked={accepted}
                whileTap={{ scale: 0.98 }}
                onClick={() => setAccepted(!accepted)}
                className="flex items-center gap-3 text-left font-semibold"
              >
                <motion.span
                  animate={{
                    backgroundColor: accepted ? "#111111" : "#ffffff",
                  }}
                  className="grid size-6 shrink-0 place-items-center rounded border"
                >
                  {accepted && <Check color="white" size={16} />}
                </motion.span>
                Client accepted outside the website
              </motion.button>
              <p className="text-sm">
                The hold ends after {data.holdHours} hours or at the start of
                the event, whichever comes first.
              </p>
              <Button
                disabled={!accepted}
                onClick={() =>
                  run({
                    action: "hold",
                    reference,
                    kobo: Number(e.kobo),
                    accepted: true,
                  })
                }
              >
                Place hold
              </Button>
            </section>
          )}
          {e.deadline && e.status !== "confirmed" && (
            <p className="font-bold">
              {staffed ? "Held until" : "Hold expired"}{" "}
              {displayTime(e.deadline)}
            </p>
          )}
          {staffed && (
            <section>
              <h3 className="mb-5 text-xl font-bold">
                Team · {e.assigned.length} of {p.ushers}
              </h3>
              {data.roster.map((person) => {
                const selected = e.assigned.includes(person.id),
                  conflict = busy(e, person.id, data.items, data.buffer, now);
                const full = e.assigned.length >= p.ushers;
                return (
                  <div
                    key={person.id}
                    className="flex items-center justify-between gap-3 border-t border-neutral-200 py-3"
                  >
                    <span>
                      {person.name}
                      {conflict && (
                        <small className="block text-neutral-600">
                          Busy · {displayTime(conflict.start!)}, including
                          travel time
                        </small>
                      )}
                    </span>
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      type="button"
                      aria-label={
                        (selected ? "Remove " : "Assign ") + person.name
                      }
                      className="inline-flex items-center gap-1 rounded-lg border p-2 text-sm font-bold disabled:opacity-50"
                      disabled={
                        !upcoming || (!selected && (!!conflict || full))
                      }
                      onClick={() =>
                        run({
                          action: selected ? "remove" : "assign",
                          reference,
                          usher: person.id,
                        })
                      }
                    >
                      {selected ? <Minus size={15} /> : <Plus size={15} />}
                      {selected
                        ? "Remove"
                        : conflict
                          ? "Busy"
                          : full
                            ? "Full"
                            : "Assign"}
                    </motion.button>
                  </div>
                );
              })}
              {upcoming && (
                <div className="mt-4">
                  <AddUsher key={data.roster.length} run={run} />
                </div>
              )}
            </section>
          )}
        </>
      )}
      <p className="border-t border-neutral-200 pt-4 text-xs text-neutral-600">
        Reference · {reference}
      </p>
    </div>
  );
}
