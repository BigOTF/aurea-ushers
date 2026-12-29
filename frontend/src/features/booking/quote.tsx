"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { money, displayTime } from "@/utils/shifts";
import { serviceById } from "@/data/services";
import { fieldStyle } from "@/styles/forms";
import { TimePicker } from "@/components/ui/time-picker";
import { Calendar } from "@/components/ui/calendar";
import { dayOf } from "@/utils/shifts";
import Link from "next/link";
type Offer = {
  change?: { guests: number; ushers: number; time: string; date: string };
  reference: string;
  start: string;
  end: string;
  note: string;
  kobo: string;
  deadline: string;
  status: string;
  reply: string;
  counter: string;
  clientNote: string;
  event: {
    name: string;
    service: string;
    venue: string;
    guests: number;
    ushers: number;
    dress?: string;
    notes?: string;
  };
};
async function request(action: string, extra = {}) {
  const token = window.location.hash.slice(1);
  if (!token) throw Error("Open the private link in your latest quote email.");
  const res = await fetch("/api/v1/quotes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, token, ...extra }),
    cache: "no-store",
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) {
    const code = (await res.json().catch(() => ({}))).error;
    throw Error(
      code === "capacity_unavailable"
        ? "The team is no longer available for this time. Please contact us."
        : res.status === 404 || res.status === 422
          ? "Check the link in your latest quote email. This link may have expired or been replaced."
          : res.status === 409
            ? "This quote has changed. Reload to see the latest response."
            : "We couldn’t reach the agency. Reload to check the latest response.",
    );
  }
  return res.json();
}
export function Quote() {
  const [now, tick] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), 15000);
    return () => clearInterval(timer);
  }, []);
  const [offer, set] = useState<Offer>();
  const [choice, choose] = useState("");
  const [error, report] = useState("");
  const [busy, wait] = useState(false);
  useEffect(() => {
    let live = true;
    if (!window.location.hash) return;
    request("view")
      .then((data) => {
        if (live) set(data);
      })
      .catch((err) => {
        if (live) report(err.message);
      });
    return () => {
      live = false;
    };
  }, []);
  const e = offer?.event;
  const [lookup, show] = useState(false);
  useEffect(() => {
    const load = () => {
      show(!location.hash);
    };
    load();
    const reload = () => location.reload();
    window.addEventListener("hashchange", reload);
    return () => window.removeEventListener("hashchange", reload);
  }, []);
  if (lookup) return <Lookup />;
  return (
    <div className="mx-auto max-w-3xl space-y-7 px-5 py-14">
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">
        {offer && !offer.kobo ? "Your booking request" : "Your staffing quote"}
      </h1>
      {offer && e ? (
        <>
          <section className="rounded-3xl bg-black bg-[url(/grain.png)] p-7 text-white sm:p-10">
            <div className="flex flex-wrap justify-between gap-2 text-sm text-neutral-300">
              <span>{serviceById(e.service)?.name}</span>
              <span>Ref. {offer.reference}</span>
            </div>
            <p className="mt-6 text-4xl font-bold tracking-tight wrap-anywhere sm:text-6xl">
              {offer.kobo ? money(offer.kobo) : "Awaiting quote"}
            </p>
            {offer.note && (
              <p className="mt-6 border-t border-white/25 pt-5 leading-7 whitespace-pre-wrap wrap-anywhere">
                {offer.note}
              </p>
            )}
          </section>
          <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="mb-6 border-b border-neutral-200 pb-4 text-xl font-bold">
              Event details
            </h2>
            <dl className="grid grid-cols-2 gap-6">
              {[
                ["Prepared for", e.name],
                ["Venue", e.venue],
                ["Starts · WAT", displayTime(offer.start)],
                ["Ends · WAT", displayTime(offer.end)],
                ["Guests", e.guests],
                ["Ushers", e.ushers],
                ["Dress code", e.dress],
                ["Special requests", e.notes],
              ].map(([key, value]) =>
                value ? (
                  <div
                    key={key}
                    className={
                      [
                        "Special requests",
                        "Dress code",
                        "Venue",
                        "Prepared for",
                      ].includes(String(key))
                        ? "col-span-2 sm:col-span-1"
                        : ""
                    }
                  >
                    <dt className="text-sm text-neutral-600">{key}</dt>
                    <dd className="font-semibold whitespace-pre-wrap wrap-anywhere">
                      {value}
                    </dd>
                  </div>
                ) : null,
              )}
            </dl>
          </section>
          {offer.change ? (
            <aside className="rounded-2xl bg-neutral-100 p-6">
              <h2 className="text-xl font-bold">Changes awaiting review</h2>
              <p className="mt-3">
                {offer.change.date} · {offer.change.time} WAT ·{" "}
                {offer.change.guests} guests · {offer.change.ushers} ushers
              </p>
              <p className="mt-2">
                Your current details stay in place until we approve the changes.
              </p>
            </aside>
          ) : offer.status === "quoted" ? (
            <>
              <p>
                Accepting places a temporary hold if staff are still available.
                Our team will confirm the booking separately.
              </p>
              <div className="flex flex-wrap gap-3">
                {["accept", "counter", "decline"]
                  .filter((a) => a !== "counter" || !offer.counter)
                  .map((action, i) => (
                    <Button
                      key={action}
                      disabled={busy}
                      aria-pressed={choice === action}
                      className={
                        choice === action || (!choice && !i)
                          ? ""
                          : "border bg-white text-black hover:bg-neutral-100"
                      }
                      onClick={() => {
                        choose(action);
                        report("");
                      }}
                    >
                      {action === "accept"
                        ? "Accept quote"
                        : action === "decline"
                          ? "Decline"
                          : "Suggest a price"}
                    </Button>
                  ))}
              </div>
              {choice && (
                <motion.form
                  key={choice}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4 rounded-2xl bg-neutral-100 p-6"
                  onSubmit={async (ev) => {
                    ev.preventDefault();
                    if (busy) return;
                    const f = new FormData(ev.currentTarget);
                    wait(true);
                    report("");
                    try {
                      await request(
                        choice,
                        choice === "accept"
                          ? { kobo: Number(offer.kobo) }
                          : choice === "counter"
                            ? {
                                kobo: Math.round(Number(f.get("amount")) * 100),
                                note: f.get("note"),
                              }
                            : {},
                      );
                      choose("");
                      set(await request("view"));
                    } catch (err) {
                      report(
                        err instanceof Error
                          ? err.message
                          : "Reload to check your response.",
                      );
                    } finally {
                      wait(false);
                    }
                  }}
                >
                  {choice === "counter" ? (
                    <>
                      <label className="block font-bold">
                        Your proposed total (₦)
                        <input
                          name="amount"
                          type="number"
                          required
                          min=".01"
                          max={(Number(offer.kobo) - 1) / 100}
                          step=".01"
                          className={fieldStyle}
                        />
                      </label>
                      <label className="block">
                        Message (optional)
                        <textarea
                          name="note"
                          maxLength={500}
                          className={fieldStyle}
                        />
                      </label>
                    </>
                  ) : (
                    <p>
                      {choice === "accept"
                        ? "Accept this quote for " + money(offer.kobo) + "?"
                        : "Decline this quote? This closes the request."}
                    </p>
                  )}
                  <Button disabled={busy}>
                    {busy
                      ? "Sending…"
                      : choice === "accept"
                        ? "Confirm acceptance"
                        : choice === "decline"
                          ? "Confirm decline"
                          : "Send counteroffer"}
                  </Button>
                </motion.form>
              )}
            </>
          ) : (
            <p
              role="status"
              className="rounded-xl bg-neutral-100 p-6 font-semibold"
            >
              {offer.status === "declined" && !offer.reply
                ? "The agency declined your offer. This request is closed."
                : offer.status === "requested" && !offer.reply
                  ? "We’ll email your quote after review."
                  : offer.status === "cancelled"
                    ? "Booking cancelled"
                    : offer.status === "confirmed"
                      ? "Booking confirmed"
                      : offer.reply === "countered"
                        ? "Your offer of " +
                          money(offer.counter) +
                          " is with our team."
                        : offer.reply === "declined"
                          ? "You declined this quote."
                          : offer.deadline && Date.parse(offer.deadline) > now
                            ? "Quote accepted. Staff held until " +
                              displayTime(offer.deadline) +
                              " WAT."
                            : "This quote is closed."}
            </p>
          )}
          {!offer.change &&
            !choice &&
            (["requested", "quoted", "confirmed"].includes(offer.status) ||
              (offer.status === "held" &&
                Date.parse(offer.deadline) > now)) && (
              <ChangeForm offer={offer} update={set} />
            )}
        </>
      ) : (
        !error && <p role="status">Opening your quote…</p>
      )}
      {error && (
        <p role="alert">
          {error}{" "}
          <button className="underline" onClick={() => location.reload()}>
            Reload
          </button>{" "}
          <a className="underline" href="/quote">
            Get a new link
          </a>
        </p>
      )}
      <div className="mt-7 border-t border-neutral-200 pt-6">
        <Link
          href="/contact"
          className="block w-fit text-sm font-semibold underline underline-offset-4"
        >
          Contact the team
        </Link>
      </div>
    </div>
  );
}

function Lookup() {
  const [state, set] = useState("");
  return (
    <div className="mx-auto max-w-xl px-6 py-24">
      <h1 className="text-5xl font-extrabold tracking-tight">Manage booking</h1>
      <p className="my-6 text-neutral-600">
        Reschedule your event or adjust guest and usher numbers. Enter your
        reference to get a private link at the email address you booked with.
      </p>
      <form
        className="space-y-5"
        onSubmit={async (e) => {
          e.preventDefault();
          const reference = new FormData(e.currentTarget).get("reference");
          set("Sending…");
          try {
            const r = await fetch("/api/v1/quotes", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ action: "access", reference }),
            });
            set(
              r.ok
                ? "If this reference matches an upcoming booking, check your email for a private link."
                : r.status === 422
                  ? "Check the 12 letters and numbers in your reference."
                  : "Please try again later.",
            );
          } catch {
            set("Couldn’t connect. Please try again.");
          }
        }}
      >
        <label className="block font-bold">
          Booking reference
          <input
            name="reference"
            placeholder="AB12-CD34-EF56"
            required
            maxLength={36}
            className={fieldStyle}
          />
        </label>
        <Button disabled={state === "Sending…"}>Email my link</Button>
        <p role="status">{state}</p>
      </form>
    </div>
  );
}
function ChangeForm({
  offer,
  update,
}: {
  offer: Offer;
  update: (value: Offer) => void;
}) {
  const [open, toggle] = useState(false);
  const [date, setDate] = useState(dayOf(offer.start));
  const [time, setTime] = useState(
    new Date(offer.start).toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Africa/Lagos",
    }),
  );
  const [busy, wait] = useState(false);
  const [error, report] = useState("");
  if (!open)
    return (
      <button
        className="block w-full rounded-2xl border border-neutral-300 px-5 py-4 text-left font-bold hover:bg-neutral-100"
        onClick={() => toggle(true)}
      >
        Request changes · Reschedule or update staffing ↗
      </button>
    );
  return (
    <motion.form
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55 }}
      className="space-y-6 rounded-2xl border p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const change = {
          date,
          time,
          guests: Number(data.get("guests")),
          ushers: Number(data.get("ushers")),
        };
        wait(true);
        report("");
        try {
          await request("change", change);
          update({ ...offer, change });
        } catch {
          report(
            "Check that you changed at least one detail, selected a future time and requested an available team size. Reload if the booking has changed.",
          );
        } finally {
          wait(false);
        }
      }}
    >
      <h2 className="text-2xl font-bold">Request changes</h2>
      <p>
        Choose your new date, time or headcount. We’ll review availability
        before changing your booking.
      </p>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-bold">{date}</p>
          <Calendar value={date} onChange={setDate} />
        </div>
        <TimePicker value={time} onChange={setTime} invalid={false} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <label>
          Guests
          <input
            type="number"
            required
            min="1"
            max="100000"
            defaultValue={offer.event.guests}
            name="guests"
            className={fieldStyle}
          />
        </label>
        <label>
          Ushers
          <input
            type="number"
            required
            min="1"
            max="10000"
            name="ushers"
            defaultValue={offer.event.ushers}
            className={fieldStyle}
          />
        </label>
      </div>
      {error && <p role="alert">{error}</p>}
      <div className="flex flex-wrap gap-4">
        <Button disabled={busy}>Send changes</Button>
        <button disabled={busy} type="button" onClick={() => toggle(false)}>
          Cancel
        </button>
      </div>
    </motion.form>
  );
}
