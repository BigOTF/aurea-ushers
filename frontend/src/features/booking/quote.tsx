"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { money, displayTime } from "@/utils/shifts";
import { serviceById } from "@/data/services";
import { fieldStyle } from "@/styles/forms";
import Link from "next/link";
type Offer = {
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
  return (
    <div className="mx-auto max-w-3xl space-y-7 px-5 py-14">
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">
        Your staffing quote
      </h1>
      {offer && e ? (
        <>
          <section className="rounded-3xl bg-black bg-[url(/grain.png)] p-7 text-white sm:p-10">
            <div className="flex flex-wrap justify-between gap-2 text-sm text-neutral-300">
              <span>{serviceById(e.service)?.name}</span>
              <span>Ref. {offer.reference}</span>
            </div>
            <p className="mt-6 text-4xl font-bold tracking-tight wrap-anywhere sm:text-6xl">
              {money(offer.kobo)}
            </p>
            {offer.note && (
              <p className="mt-6 border-t border-white/25 pt-5 leading-7 whitespace-pre-wrap wrap-anywhere">
                {offer.note}
              </p>
            )}
          </section>
          <dl className="grid gap-5 rounded-2xl border p-6 sm:grid-cols-2">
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
                <div key={key}>
                  <dt className="text-sm text-neutral-600">{key}</dt>
                  <dd className="font-semibold whitespace-pre-wrap wrap-anywhere">
                    {value}
                  </dd>
                </div>
              ) : null,
            )}
          </dl>
          {offer.status === "quoted" ? (
            <>
              <p>
                Accepting places a temporary hold if staff are still available.
                Our team will confirm the booking separately.
              </p>
              <div className="flex flex-wrap gap-3">
                {["accept", "counter", "decline"].map((action, i) => (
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
                    {["Accept quote", "Suggest a price", "Decline"][i]}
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
              {offer.status === "cancelled"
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
        </>
      ) : (
        !error && <p role="status">Opening your quote…</p>
      )}
      {error && (
        <p role="alert">
          {error}{" "}
          <button className="underline" onClick={() => location.reload()}>
            Reload
          </button>
        </p>
      )}
      <Link
        href="/contact"
        className="inline-block underline underline-offset-4"
      >
        Contact the team
      </Link>
    </div>
  );
}
