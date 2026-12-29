"use client";
import { displayReference } from "@/utils/reference";
import { StaffShell } from "./shell";
import { useRef, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { DayPicker } from "react-day-picker";
import {
  Inbox,
  CalendarDays,
  Users,
  ArrowLeft,
  Search,
  Mail,
  UserRoundSearch,
} from "lucide-react";
import { FormError } from "@/components/shared/form-error";
import { serviceById } from "@/data/services";
import { active, displayTime, onDate } from "@/utils/shifts";
import { dateKey } from "@/utils/dates";
import type { Overview, Enquiry, Run } from "@/types/operations";
import { Details, AddUsher } from "./details";
import { updateStaff } from "./update";
export function Workspace({
  initialTab,
  data,
  role,
  today,
  initialTime,
  failed,
}: {
  initialTab: string;
  data: Overview;
  role: string;
  today: string;
  initialTime: number;
  failed: boolean;
}) {
  const router = useRouter();
  const [tab, change] = useState(initialTab);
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
  const previous = useRef(data.items);
  const [alerts, setAlerts] = useState<string[]>([]);
  useEffect(() => {
    const prior = new Map(previous.current.map((row) => [row.reference, row]));
    previous.current = data.items;
    const incoming = data.items
      .filter((row) => {
        const before = prior.get(row.reference);
        return (
          !before ||
          (row.change && !before.change) ||
          (row.repliedAt &&
            row.repliedAt !== before.repliedAt &&
            before.reply !== "countered")
        );
      })
      .map((row) => row.reference);
    if (incoming.length) {
      const timer = setTimeout(
        () => setAlerts((old) => Array.from(new Set([...incoming, ...old]))),
        0,
      );
      return () => clearTimeout(timer);
    }
  }, [data.items]);
  const nextAlert = data.items.find((row) => alerts.includes(row.reference));
  useEffect(() => {
    if (pending) return;
    const refresh = () => {
      if (!document.hidden) router.refresh();
    };
    const timer = setInterval(refresh, 10000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [pending, router]);

  const run: Run = (update) => {
    report("");
    say("");
    start(async () => {
      try {
        const problem = await updateStaff(update);
        report(problem);
        if (
          !problem &&
          (update.action === "decide" ||
            update.action === "quote" ||
            update.action === "hold" ||
            update.action === "cancel" ||
            update.action === "reschedule")
        ) {
          if (tab === "Inbox") setFilter("All");
          select(update.reference);
        }
        if (!problem && "reference" in update)
          setAlerts((old) => old.filter((ref) => ref !== update.reference));
        if (!problem)
          say(
            {
              cancel: "Booking cancelled",
              reschedule: "Event moved",
              add: "Usher added",
              assign: "Usher assigned",
              remove: "Assignment removed",
              decide: "Decision saved · client email queued",
              quote: "Quote queued for delivery",
              approveChange: "Booking updated",
              rejectChange: "Change declined",
              resend: "Quote email queued again",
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
  const badge = (e: Enquiry) =>
    e.change
      ? "Change requested"
      : e.reply === "countered" && e.status === "requested"
        ? "Counteroffer"
        : e.reply === "accepted" && status(e) === "held"
          ? "Accepted · held"
          : status(e);
  const filtered = data.items
    .filter((e) =>
      tab === "Calendar"
        ? onDate(e, day)
        : filter === "All" ||
          (filter === "Changes" && !!e.change) ||
          (filter === "Counteroffers" && badge(e) === "Counteroffer") ||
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
        displayReference(e.reference),
        displayReference(e.reference).replaceAll("-", ""),
        serviceById(e.payload.service)?.name,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase().trim()),
    );
  if (tab === "Calendar")
    filtered.sort((a, b) => a.start!.localeCompare(b.start!));
  const selected = filtered.find((e) => e.reference === id) ?? filtered[0];
  const reservations = data.items.filter(
    (e) => active(e, now) && Date.parse(e.end!) > now,
  );
  const stats = [
    [
      "Awaiting review",
      data.items.filter(
        (e) => status(e) === "requested" || status(e) === "Message",
      ).length,
      Inbox,
    ],
    ["Active reservations", reservations.length, CalendarDays],
    [
      "Open shifts",
      reservations.reduce(
        (total, e) => total + Math.max(0, e.payload.ushers - e.assigned.length),
        0,
      ),
      UserRoundSearch,
    ],
    ["Team members", data.roster.length, Users],
  ] as const;
  const errors = <FormError message={error} />;
  return (
    <StaffShell
      role={role}
      current={tab}
      pending={pending}
      title={
        tab === "Inbox"
          ? "Event inbox"
          : tab === "Calendar"
            ? "Event calendar"
            : "Usher roster"
      }
      refresh={() => {
        report("");
        start(() => router.refresh());
      }}
      onTab={(name) => {
        change(name);
        reset();
        find("");
        setFilter("All");
        window.history.replaceState(
          null,
          "",
          name === "Inbox" ? "/staff" : "/staff?view=" + name.toLowerCase(),
        );
        window.scrollTo(0, 0);
      }}
    >
      {nextAlert && (
        <div
          role="status"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-black px-5 py-4 text-sm text-white"
        >
          <span>
            {alerts.length} new {alerts.length === 1 ? "update" : "updates"} ·{" "}
            {nextAlert.payload.name} · {badge(nextAlert)}
          </span>
          <button
            className="font-bold underline"
            onClick={() => {
              change("Inbox");
              find("");
              setFilter("All");
              select(nextAlert.reference);
              setAlerts((old) =>
                old.filter((id) => id !== nextAlert.reference),
              );
            }}
          >
            View in inbox
          </button>
        </div>
      )}
      <div
        className={
          (id && selected ? "hidden lg:grid" : "grid") +
          " mb-6 grid-cols-2 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm sm:grid-cols-4"
        }
      >
        {stats.map(([name, count, Icon], i) => (
          <div
            key={name}
            className={
              "border-neutral-200 p-4 sm:px-5 xl:px-7 " +
              (i === 0
                ? "bg-neutral-950 bg-[url(/grain.png)] text-white"
                : "border-l max-sm:border-b")
            }
          >
            <div className="flex items-center justify-between gap-2 text-xs font-semibold sm:text-sm">
              <span>{name}</span>
              <Icon size={17} className="hidden opacity-75 xl:block" />
            </div>
            <motion.div
              key={count}
              initial={{ y: 5, opacity: 0.5 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="mt-2 text-3xl font-bold tabular-nums"
            >
              {count}
            </motion.div>
          </div>
        ))}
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
              <div className="grid items-start gap-5 lg:grid-cols-[3fr_2fr] [&>div]:rounded-2xl [&>div]:bg-white [&>div]:p-6 [&>div]:shadow-sm">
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
                        className="border-b border-neutral-200 py-4 first:pt-0 last:border-none"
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
              <div className="grid items-start gap-5 lg:grid-cols-[minmax(310px,2fr)_minmax(0,3fr)]">
                <section
                  className={
                    (id && selected ? "hidden lg:block" : "") +
                    " min-w-0 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm " +
                    (!filtered.length ? "lg:col-span-2" : "")
                  }
                >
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
                      <label className="mx-4 mt-4 flex items-center gap-3 rounded-lg border border-neutral-200 bg-neutral-50 px-3 text-sm focus-within:border-black">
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
                      <div className="my-4 flex flex-wrap gap-1.5 px-4">
                        {[
                          "All",
                          "Requested",
                          "Counteroffers",
                          "Changes",
                          "Quoted",
                          "Declined",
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
                            className="cursor-pointer rounded-md border border-neutral-200 px-2.5 py-2 text-xs font-bold"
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
                    <p className="border-t border-neutral-200 px-6 py-16 text-center font-semibold">
                      <Inbox className="mx-auto mb-4" size={32} />
                      {tab === "Calendar"
                        ? "No events on this date."
                        : data.items.length
                          ? "No matching requests."
                          : "Your inbox is clear. New requests will appear here."}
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
                      className="block w-full cursor-pointer border-t border-neutral-200 p-4 text-left transition-colors hover:bg-neutral-50 aria-current:bg-neutral-100 aria-current:shadow-[inset_3px_0_black]"
                    >
                      <span className="flex items-start justify-between gap-3">
                        <strong className="wrap-anywhere">
                          {e.payload.name}
                        </strong>
                        <span className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs font-bold capitalize">
                          {badge(e)}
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
                      " min-w-0 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-7"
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
                      onFocusCapture={() => {
                        if (!id) select(selected.reference);
                      }}
                      key={
                        selected.reference + selected.status + selected.revision
                      }
                      initial={{ opacity: 0, y: 7 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45 }}
                    >
                      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-4 text-xs">
                        <span className="font-mono wrap-anywhere text-neutral-600">
                          {displayReference(selected.reference)}
                        </span>
                        <span className="rounded-md bg-black px-3 py-1.5 font-semibold text-white capitalize">
                          {badge(selected)}
                        </span>
                      </div>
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
          className="fixed top-5 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-black px-5 py-3 text-sm text-white shadow-lg"
        >
          {notice} ×
        </button>
      )}
    </StaffShell>
  );
}
