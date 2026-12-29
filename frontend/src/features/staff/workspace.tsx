"use client";
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { DayPicker } from "react-day-picker";
import {
  Inbox,
  CalendarDays,
  Users,
  RefreshCw,
  ArrowLeft,
  Search,
  Mail,
  LogOut,
} from "lucide-react";
import { Wordmark, wrap } from "@/components/layout/brand";
import { FormError } from "@/components/shared/form-error";
import { serviceById } from "@/data/services";
import { active, displayTime, onDate } from "@/utils/shifts";
import { dateKey } from "@/utils/dates";
import type { Overview, Enquiry, Run } from "@/types/operations";
import { Details, AddUsher } from "./details";
import { updateStaff } from "./update";
import { signOut } from "./actions";
const tabs = [
  ["Inbox", Inbox],
  ["Calendar", CalendarDays],
  ["Team", Users],
] as const;
export function Workspace({
  data,
  role,
  today,
  initialTime,
  failed,
}: {
  data: Overview;
  role: string;
  today: string;
  initialTime: number;
  failed: boolean;
}) {
  const router = useRouter();
  const [tab, change] = useState("Inbox");
  const [filter, setFilter] = useState("All");
  const [search, find] = useState("");
  const [day, choose] = useState(today);
  const [id, select] = useState("");
  const [clock, tick] = useState(initialTime);
  const now = Math.max(clock, data.asOf);
  const [error, report] = useState(failed ? "Sign-out failed. Try again." : "");
  const [pending, start] = useTransition();
  const [notice, say] = useState("");
  useEffect(() => {
    const interval = setInterval(() => tick(Date.now()), 15000);
    return () => clearInterval(interval);
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timeout = setTimeout(() => say(""), 3500);
    return () => clearTimeout(timeout);
  }, [notice]);
  const run: Run = (update) => {
    report("");
    say("");
    start(async () => {
      try {
        const problem = await updateStaff(update);
        report(problem);
        if (
          !problem &&
          (update.action === "quote" ||
            update.action === "hold" ||
            update.action === "cancel" ||
            update.action === "reschedule")
        ) {
          if (tab === "Inbox") setFilter("All");
          select(update.reference);
        }
        if (!problem)
          say(
            {
              cancel: "Booking cancelled",
              reschedule: "Event moved",
              add: "Usher added",
              assign: "Usher assigned",
              remove: "Assignment removed",
              quote: "Quote saved",
              hold: "Hold placed",
              review: "Message reviewed",
            }[update.action],
          );
      } catch {
        report("Connection lost. Refresh to check your changes.");
      }
    });
  };
  function reset() {
    select("");
    report("");
    say("");
  }
  const status = (e: Enquiry) =>
    e.kind === "contacts"
      ? e.reviewed
        ? "Reviewed"
        : "Message"
      : e.status === "held" && !active(e, now)
        ? "expired"
        : e.status;
  const filtered = data.items
    .filter((e) =>
      tab === "Calendar"
        ? onDate(e, day)
        : filter === "All" ||
          (filter === "Messages"
            ? e.kind === "contacts"
            : filter.toLowerCase() === status(e)),
    )
    .filter((e) =>
      [
        e.payload.name,
        e.payload.email,
        e.payload.venue,
        e.reference,
        serviceById(e.payload.service)?.name,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase().trim()),
    );
  if (tab === "Calendar")
    filtered.sort((a, b) => a.start!.localeCompare(b.start!));
  const selected = filtered.find((e) => e.reference === id) ?? filtered[0];
  const counts = data.items.filter(
    (e) => active(e, now) && Date.parse(e.end!) > now,
  ).length;
  const errors = <FormError message={error} />;
  return (
    <div className="min-h-svh bg-neutral-50">
      <header className="bg-black bg-[url(/grain.png)] text-white">
        <div className={wrap + " flex items-center justify-between gap-3 py-6"}>
          <Wordmark />
          <form action={signOut} className="flex items-center gap-5">
            <span className="hidden text-sm capitalize text-neutral-300 sm:inline">
              {role}
            </span>
            <button className="inline-flex items-center gap-2 text-sm font-bold">
              <LogOut size={16} /> Sign out
            </button>
          </form>
        </div>
      </header>
      <div className={wrap + " pb-24"}>
        <nav
          aria-label="Operations"
          className="mb-9 flex gap-5 border-b border-neutral-300 sm:gap-10"
        >
          {tabs.map(([name, Icon]) => (
            <button
              key={name}
              type="button"
              disabled={pending}
              aria-pressed={tab === name}
              onClick={() => {
                change(name);
                reset();
                find("");
                setFilter("All");
              }}
              className="relative flex cursor-pointer items-center gap-2 py-5 text-sm font-bold text-neutral-600 aria-pressed:text-black"
            >
              <Icon size={17} className="hidden sm:block" />
              {name}
              {name === tab && (
                <motion.span
                  transition={{ duration: 0.5 }}
                  layoutId="workspace"
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-black"
                />
              )}
            </button>
          ))}
          <button
            aria-label="Refresh workspace"
            disabled={pending}
            onClick={() => {
              report("");
              start(() => router.refresh());
            }}
            className="ml-auto p-2"
          >
            <RefreshCw
              size={18}
              className={pending ? "motion-safe:animate-spin" : ""}
            />
          </button>
        </nav>
        {role === "admin" && (
          <div className="mb-6 flex gap-6 text-sm font-bold underline underline-offset-4">
            <Link href="/staff?view=recruitment">Recruitment</Link>
            <Link href="/staff?view=portfolio">Portfolio</Link>
            <Link href="/staff?view=activity">Activity log</Link>
          </div>
        )}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            {tab === "Inbox"
              ? "Event inbox"
              : tab === "Calendar"
                ? "Event calendar"
                : "Usher roster"}
          </h1>
          <p className="text-sm text-neutral-600">
            {counts} active {counts === 1 ? "reservation" : "reservations"} ·
            Lagos time
          </p>
        </div>
        <fieldset disabled={pending} aria-busy={pending} className="min-w-0">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              {tab === "Team" ? (
                <div className="grid gap-10 lg:grid-cols-[2fr_1fr]">
                  <div>
                    {!data.roster.length && (
                      <p>Add the first usher to start assigning shifts.</p>
                    )}
                    {data.roster.map((person) => {
                      const shifts = data.items
                        .filter(
                          (e) =>
                            active(e, now) &&
                            e.assigned.includes(person.id) &&
                            Date.parse(e.end!) > now,
                        )
                        .sort((a, b) => a.start!.localeCompare(b.start!));
                      return (
                        <article
                          key={person.id}
                          className="border-t border-neutral-300 py-5"
                        >
                          <h2 className="text-xl font-bold">{person.name}</h2>
                          {!shifts.length && (
                            <p className="mt-1 text-sm text-neutral-600">
                              No upcoming shifts
                            </p>
                          )}
                          {shifts.map((e) => (
                            <button
                              key={e.reference}
                              className="mt-2 block text-left underline underline-offset-4"
                              onClick={() => {
                                change("Inbox");
                                select(e.reference);
                              }}
                            >
                              {displayTime(e.start!)} · {e.payload.venue}
                            </button>
                          ))}
                        </article>
                      );
                    })}
                  </div>
                  <div>
                    <AddUsher key={data.roster.length} run={run} />
                    {errors}
                  </div>
                </div>
              ) : (
                <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-12">
                  <section className={id && selected ? "hidden lg:block" : ""}>
                    {tab === "Calendar" ? (
                      <motion.div
                        key={day.slice(0, 7)}
                        initial={{ opacity: 0.65 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.45 }}
                        className="mb-6 rounded-xl bg-white p-4"
                      >
                        <DayPicker
                          mode="single"
                          selected={new Date(day + "T12:00")}
                          today={new Date(today + "T12:00")}
                          month={new Date(day + "T12:00")}
                          onMonthChange={(d) => {
                            choose(dateKey(d));
                            reset();
                          }}
                          onSelect={(d) => {
                            if (d) {
                              choose(dateKey(d));
                              reset();
                            }
                          }}
                          modifiers={{
                            scheduled: (d) =>
                              data.items.some((e) => onDate(e, dateKey(d))),
                          }}
                          modifiersClassNames={{
                            scheduled:
                              "underline underline-offset-4 font-extrabold",
                          }}
                          classNames={{
                            root: "relative",
                            month_caption: "flex h-11 items-center font-bold",
                            nav: "absolute right-0 top-0 flex",
                            button_next: "p-2",
                            button_previous: "p-2",
                            month_grid: "w-full table-fixed text-sm",
                            weekday: "py-2 text-xs",
                            day_button:
                              "h-10 w-full cursor-pointer rounded-md hover:bg-neutral-100",
                            selected:
                              "[&_button]:bg-black [&_button]:text-white [&_button:hover]:bg-neutral-800",
                          }}
                        />
                      </motion.div>
                    ) : (
                      <>
                        <label className="flex items-center gap-3 rounded-lg border border-neutral-300 bg-white px-4 focus-within:border-black">
                          <Search size={17} />
                          <input
                            type="search"
                            aria-label="Search requests"
                            placeholder="Name, venue or reference"
                            className="h-12 w-full min-w-0 outline-none"
                            value={search}
                            onChange={(e) => {
                              find(e.target.value);
                              reset();
                            }}
                          />
                        </label>
                        <div className="my-5 flex flex-wrap gap-2">
                          {[
                            "All",
                            "Requested",
                            "Quoted",
                            "Held",
                            "Confirmed",
                            "Expired",
                            "Cancelled",
                            "Messages",
                          ].map((name) => (
                            <motion.button
                              whileTap={{ scale: 0.95 }}
                              transition={{ duration: 0.4 }}
                              animate={{
                                backgroundColor:
                                  filter === name ? "#111111" : "#ffffff",
                                color: filter === name ? "#ffffff" : "#171717",
                              }}
                              aria-pressed={filter === name}
                              className="cursor-pointer rounded-full border border-neutral-200 px-3 py-2 text-xs font-bold"
                              key={name}
                              onClick={() => {
                                setFilter(name);
                                reset();
                              }}
                            >
                              {name}
                            </motion.button>
                          ))}
                        </div>
                      </>
                    )}
                    {!filtered.length && (
                      <p className="py-6 text-neutral-600">
                        {tab === "Calendar"
                          ? "No events on this date."
                          : "No matching requests."}
                      </p>
                    )}
                    {filtered.map((e) => (
                      <button
                        key={e.reference}
                        aria-current={selected === e ? "true" : undefined}
                        onClick={() => {
                          reset();
                          select(e.reference);
                          if (window.innerWidth < 1024) window.scrollTo(0, 0);
                        }}
                        className="block w-full cursor-pointer border-t border-neutral-200 p-4 text-left hover:bg-white aria-current:bg-white aria-current:shadow-[-3px_0_black]"
                      >
                        <span className="flex items-start justify-between gap-3">
                          <strong className="wrap-anywhere">
                            {e.payload.name}
                          </strong>
                          <span className="text-xs font-bold capitalize">
                            {status(e)}
                          </span>
                        </span>
                        <span className="mt-2 flex flex-wrap items-center gap-1 text-sm text-neutral-600">
                          {e.start ? (
                            serviceById(e.payload.service)?.name
                          ) : (
                            <Mail size={15} />
                          )}{" "}
                          · {displayTime(e.start || e.created)}
                        </span>
                      </button>
                    ))}
                  </section>
                  {selected && (
                    <section
                      className={
                        (id ? "block" : "hidden lg:block") +
                        " min-w-0 rounded-2xl border border-neutral-200 bg-white p-5 sm:p-8"
                      }
                    >
                      <button
                        className="mb-6 flex items-center gap-2 font-bold lg:hidden"
                        onClick={reset}
                      >
                        <ArrowLeft size={17} />
                        Back to {tab.toLowerCase()}
                      </button>
                      <motion.div
                        key={selected.reference}
                        initial={{ opacity: 0, y: 7 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45 }}
                      >
                        <Details
                          item={selected}
                          data={data}
                          now={now}
                          run={run}
                        />
                      </motion.div>
                    </section>
                  )}
                  <div className="fixed inset-x-4 bottom-6 z-20 mx-auto max-w-lg">
                    {error && (
                      <div className="rounded-lg bg-white shadow-lg">
                        <FormError message={error}>
                          <button
                            onClick={() => report("")}
                            className="ml-2 underline"
                          >
                            Dismiss
                          </button>
                        </FormError>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </fieldset>
        {notice && (
          <button
            onClick={() => say("")}
            role="status"
            className="fixed top-5 left-1/2 z-10 -translate-x-1/2 rounded-lg bg-black px-5 py-3 text-sm text-white shadow-lg"
          >
            {notice} ×
          </button>
        )}
      </div>
    </div>
  );
}
