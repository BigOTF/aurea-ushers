"use client";
import { Receipt } from "@/components/shared/receipt";
import { useSubmission } from "@/hooks/useSubmission";
import { checkAvailability, RequestProblem } from "@/services/api";
import { useState, useRef } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { endTime } from "@/utils/dates";
import { TimePicker } from "@/components/ui/time-picker";
import { Calendar } from "@/components/ui/calendar";
import { serviceById } from "@/data/services";
import { label } from "@/components/layout/brand";
import Link from "next/link";
import Image from "next/image";
import {
  Pencil,
  CalendarDays,
  Users,
  UserRound,
  ArrowRight,
  ArrowLeft,
  Check,
  Building2,
  Mic2,
  PartyPopper,
  Heart,
  Star,
} from "lucide-react";
const options = [
  ["conference", Building2],
  ["live", Mic2],
  ["vip", Star],
  ["dinner", PartyPopper],
  ["wedding", Heart],
] as const;
import { FormError } from "@/components/shared/form-error";
import { fieldStyle } from "@/styles/forms";
import { schema } from "@/validations/booking";
type Data = z.infer<typeof schema>;
const groups: (keyof Data)[][] = [
  ["service", "date", "time", "hours", "venue"],
  ["guests", "ushers", "dress", "notes"],
  ["name", "email", "phone"],
];
const headings = ["Event details", "Staffing", "Your details", "Review"];
const labels: Record<keyof Data, string> = {
  service: "Service",
  date: "Event date",
  time: "Start time",
  hours: "Duration in hours",
  venue: "Venue address",
  guests: "Guest count",
  ushers: "Number of ushers",
  dress: "Dress code (optional)",
  notes: "Special requests (optional)",
  name: "Full name",
  email: "Email",
  phone: "Phone",
};
export function Booking({ initial }: { initial: string }) {
  const [step, set] = useState(0);
  const { submit, pending, error, setError: report, receipt } = useSubmission();
  const [offline, setOffline] = useState(false);
  const [checking, check] = useState(false);
  const busy = useRef(false);
  const heading = useRef<HTMLOListElement>(null);
  const {
    register,
    control,
    setValue,
    trigger,
    getValues,
    setError,
    formState: { errors },
  } = useForm<Data>({
    resolver: zodResolver(schema),
    defaultValues: {
      service: initial,
      time: "",
      date: "",
      hours: "4",
      dress: "",
      notes: "",
    },
  });
  const service = useWatch({ control, name: "service" });
  const date = useWatch({ control, name: "date" });
  const time = useWatch({ control, name: "time" });
  const data = getValues();
  function go(n: number) {
    report("");
    setOffline(false);
    set(n);
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "nearest" });
  }
  async function next(draft = false) {
    if (busy.current || step >= 3) return;
    busy.current = true;
    try {
      if (!(await trigger(groups[step], { shouldFocus: true }))) return;
      const current = getValues();
      if (
        Date.parse(current.date + "T" + current.time + ":00+01:00") <=
        Date.now()
      ) {
        setError("time", { message: "Choose a future start time" });
        go(0);
        return;
      }
      if (step === 1 && !draft) {
        setOffline(false);
        report("");
        check(true);
        try {
          const { date, time, hours, ushers } = current;
          if (
            !(await checkAvailability({
              date,
              time,
              hours: Number(hours),
              ushers: Number(ushers),
            }))
          ) {
            setError("ushers", {
              type: "capacity",
              message:
                "That team size is unavailable. Try fewer ushers or another time.",
            });
            return;
          }
        } catch (e) {
          setOffline(!(e instanceof RequestProblem));
          report(
            e instanceof RequestProblem
              ? e.message
              : "Availability is temporarily offline. Retry or finish your details. We’ll check again when you request a quote.",
          );
          return;
        } finally {
          check(false);
        }
      }
      go(step + 1);
    } finally {
      busy.current = false;
    }
  }
  function requestQuote() {
    const result = schema.safeParse(getValues());
    if (!result.success) {
      go(0);
      report("Please review your event details and date again.");
      return;
    }
    const body = result.data;
    const selected = serviceById(body.service);
    if (selected)
      void submit({
        kind: "bookings",
        body: {
          ...body,
          service: selected.id,
          guests: Number(body.guests),
          ushers: Number(body.ushers),
          hours: Number(body.hours),
        },
      });
  }
  if (receipt)
    return (
      <div className="bg-neutral-50 px-4 py-14">
        <h1 className="sr-only">Plan your event</h1>
        <Receipt receipt={receipt} />
      </div>
    );
  return (
    <div className="mx-auto grid max-w-[1600px] items-start gap-5 px-4 py-5 sm:px-8 lg:grid-cols-[32%_minmax(0,1fr)] lg:gap-10 lg:py-8">
      <aside className="relative isolate flex min-h-36 items-end overflow-hidden rounded-3xl bg-black text-white lg:sticky lg:top-28 lg:min-h-[calc(100svh-9rem)]">
        <Image
          src="/staff/crowd.webp"
          fill
          preload
          sizes="(min-width:1024px) 33vw,100vw"
          alt=""
          className="-z-20 object-cover grayscale"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-black via-black/55 to-black/10" />
        <div className="w-full px-6 py-7 sm:px-10 lg:px-[2.5vw] lg:py-10">
          <h1 className="text-[clamp(2rem,4.4vw,4.8rem)] font-extrabold leading-[1.03] tracking-[-.045em] text-balance">
            Plan your event
          </h1>
          <p className="mt-3 max-w-sm text-sm leading-6 text-neutral-200 lg:mt-6 lg:text-base">
            We’ll review your staffing needs and send a quote.
          </p>
          <Link
            className="mt-5 inline-block rounded-full border border-white/60 px-5 py-3 text-sm font-bold hover:bg-white hover:text-black"
            href="/quote"
          >
            Reschedule an existing booking ↗
          </Link>
        </div>
      </aside>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void next();
        }}
        className="mx-auto w-full max-w-[960px] min-w-0 px-1 py-4 sm:px-5 lg:px-[2vw] lg:py-5"
      >
        <ol
          ref={heading}
          tabIndex={-1}
          aria-label="Quote progress"
          className="mb-8 grid scroll-mt-28 grid-cols-4 gap-1.5 focus:outline-none sm:mb-10 sm:gap-3"
        >
          {headings.map((h, i) => (
            <li
              key={h}
              aria-current={step === i ? "step" : undefined}
              className="text-neutral-600"
            >
              <button
                type="button"
                disabled={i >= step || pending || checking}
                onClick={() => go(i)}
                className={
                  "relative flex w-full flex-col items-center gap-2 overflow-hidden rounded-2xl border py-3 text-xs font-bold sm:flex-row sm:justify-center sm:gap-3 sm:py-5 sm:text-sm " +
                  (step === i
                    ? "border-black bg-black text-white"
                    : i < step
                      ? "border-neutral-200 bg-neutral-100 text-black hover:bg-neutral-200"
                      : "border-neutral-200")
                }
              >
                <motion.span
                  animate={{ scale: step === i ? 1.08 : 1 }}
                  transition={{ duration: 0.55 }}
                  className={
                    "grid size-6 place-items-center rounded-full text-xs " +
                    (i < step
                      ? "bg-black text-white"
                      : step === i
                        ? "bg-white text-black"
                        : "bg-neutral-100")
                  }
                  aria-hidden
                >
                  {i < step ? <Check size={14} /> : i + 1}
                </motion.span>
                {["Event", "Staffing", "Contact", "Review"][i]}
              </button>
            </li>
          ))}
        </ol>
        <h2 className="sr-only">{headings[step]}</h2>
        <fieldset disabled={pending || checking}>
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            className={
              step === 3
                ? "space-y-6"
                : "grid min-w-0 grid-cols-2 gap-x-4 gap-y-6 sm:gap-x-7"
            }
          >
            {step === 3 ? (
              <>
                <h2 className="text-4xl font-extrabold tracking-[-.05em] sm:text-5xl">
                  Review your request
                </h2>
                <p className="-mt-3 text-neutral-600">
                  We’ll email your reference and send a quote after review. Your
                  date stays open until confirmed.
                </p>
                {groups.map((fields, i) => (
                  <section
                    key={i}
                    className={
                      i === 0
                        ? "overflow-hidden rounded-3xl bg-black bg-[url(/grain.png)] p-6 text-white sm:p-8"
                        : "rounded-3xl border border-neutral-200 bg-white p-6 shadow-[0_5px_18px_-12px_#0003] sm:p-8"
                    }
                  >
                    <div className="flex items-center justify-between gap-4">
                      <h3 className={label + " flex items-center gap-2"}>
                        {
                          [
                            <CalendarDays key="e" size={17} />,
                            <Users key="s" size={17} />,
                            <UserRound key="c" size={17} />,
                          ][i]
                        }
                        {headings[i]}
                      </h3>
                      <button
                        type="button"
                        className="flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-4 py-2 text-sm font-bold text-black hover:bg-neutral-100"
                        onClick={() => go(i)}
                      >
                        <Pencil size={14} />
                        Edit<span className="sr-only"> {headings[i]}</span>
                      </button>
                    </div>
                    {i === 0 && (
                      <h4 className="my-6 text-3xl font-bold tracking-tight sm:text-4xl">
                        {serviceById(data.service)?.name}
                      </h4>
                    )}
                    <dl className="mt-5 grid grid-cols-2 gap-5 border-t border-current/15 pt-5">
                      {fields
                        .filter((k) => k !== "service" && data[k]?.trim())
                        .map((k) => (
                          <div
                            key={k}
                            className={
                              "min-w-0 space-y-1 text-base sm:text-lg " +
                              ([
                                "name",
                                "notes",
                                "dress",
                                "venue",
                                "email",
                                "phone",
                                "hours",
                              ].includes(k)
                                ? "col-span-2"
                                : "")
                            }
                          >
                            <dt
                              className={
                                i === 0
                                  ? "text-sm text-neutral-300"
                                  : "text-sm text-neutral-600"
                              }
                            >
                              {labels[k].replace(" (optional)", "")}
                            </dt>
                            <dd className="font-semibold wrap-anywhere">
                              {k === "date"
                                ? new Date(
                                    data.date + "T12:00",
                                  ).toLocaleDateString("en-GB", {
                                    dateStyle: "medium",
                                  })
                                : k === "time"
                                  ? new Date(
                                      "2000-01-01T" + data.time,
                                    ).toLocaleTimeString("en-US", {
                                      hour: "numeric",
                                      minute: "2-digit",
                                    })
                                  : data[k]}
                            </dd>
                          </div>
                        ))}
                    </dl>
                    {i === 0 && (
                      <p className="mt-6 border-t border-white/25 pt-4 text-sm text-neutral-200">
                        Ends {endTime(data)} WAT
                      </p>
                    )}
                  </section>
                ))}
              </>
            ) : (
              groups[step].map((k) => (
                <div
                  key={k}
                  className={
                    ["date", "service"].includes(k)
                      ? "col-span-2 min-w-0 md:col-span-1"
                      : ["time", "hours", "guests", "ushers"].includes(k)
                        ? "min-w-0"
                        : "col-span-2 min-w-0"
                  }
                >
                  {k === "service" ? (
                    <fieldset>
                      <legend className="mb-4 text-xl font-extrabold tracking-tight">
                        Service
                      </legend>
                      <div className="grid gap-2">
                        {options.map(([id, Icon]) => {
                          const s = serviceById(id)!;
                          return (
                            <motion.button
                              type="button"
                              key={s.id}
                              aria-pressed={service === s.id}
                              onClick={() =>
                                setValue("service", s.id, {
                                  shouldValidate: true,
                                })
                              }
                              whileTap={{ scale: 0.97 }}
                              animate={{
                                backgroundColor:
                                  service === s.id ? "#111111" : "#ffffff",
                                color: service === s.id ? "#ffffff" : "#111111",
                              }}
                              className="flex w-full cursor-pointer items-center gap-3 rounded-lg border border-neutral-200 px-4 py-3.5 text-left text-sm font-semibold hover:border-black aria-pressed:border-black"
                            >
                              <Icon size={18} aria-hidden />
                              {s.name}
                              <span
                                aria-hidden
                                className="ml-auto grid size-4 shrink-0 place-items-center rounded-full border border-current"
                              >
                                {service === s.id && (
                                  <span className="size-2 rounded-full bg-white" />
                                )}
                              </span>
                            </motion.button>
                          );
                        })}
                      </div>
                    </fieldset>
                  ) : k === "date" ? (
                    <fieldset>
                      <legend className="mb-4 text-xl font-extrabold tracking-tight">
                        Event date
                      </legend>
                      <Calendar
                        value={date}
                        onChange={(v) =>
                          setValue("date", v, { shouldValidate: true })
                        }
                      />
                    </fieldset>
                  ) : k === "time" ? (
                    <TimePicker
                      invalid={!!errors.time}
                      value={time}
                      onChange={(v) =>
                        setValue("time", v, { shouldValidate: true })
                      }
                    />
                  ) : (
                    <label className="block text-sm font-bold">
                      {labels[k]}
                      <input
                        {...register(k, {
                          onChange: () => {
                            if (errors[k]) void trigger(k);
                          },
                        })}
                        spellCheck={k === "venue" ? false : undefined}
                        aria-invalid={!!errors[k]}
                        aria-describedby={errors[k] ? "error-" + k : undefined}
                        autoComplete={
                          k === "phone"
                            ? "tel"
                            : k === "email" || k === "name"
                              ? k
                              : undefined
                        }
                        className={fieldStyle}
                        type={
                          k === "email"
                            ? "email"
                            : k === "phone"
                              ? "tel"
                              : ["hours", "guests", "ushers"].includes(k)
                                ? "number"
                                : "text"
                        }
                      />
                    </label>
                  )}
                  <FormError field={k} message={errors[k]?.message} />
                </div>
              ))
            )}
          </motion.div>
          <FormError message={error}>
            {offline && (
              <button
                type="button"
                className="mt-2 block cursor-pointer font-bold underline underline-offset-4"
                onClick={() => void next(true)}
              >
                Finish details
              </button>
            )}
          </FormError>
          <div className="mt-8 flex items-center justify-between border-t border-neutral-200 pt-6">
            {step > 0 && (
              <button
                type="button"
                className="cursor-pointer text-sm font-bold"
                onClick={() => go(step - 1)}
              >
                <span className="inline-flex items-center gap-2">
                  <ArrowLeft size={16} aria-hidden />
                  Back
                </span>
              </button>
            )}
            {step === 3 && (
              <Button type="button" onClick={requestQuote}>
                {pending ? "Sending…" : "Request quote"}
              </Button>
            )}
            {step < 3 && (
              <Button className="ml-auto">
                {checking
                  ? "Checking…"
                  : step === 2
                    ? "Review details"
                    : offline
                      ? "Retry"
                      : "Continue"}
                <ArrowRight aria-hidden size={17} />
              </Button>
            )}
          </div>
        </fieldset>
      </form>
    </div>
  );
}
