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
import { Calendar } from "@/components/ui/calendar";
import { services, serviceById } from "@/data/services";
import { wrap, label } from "@/components/layout/brand";
import { fieldStyle, errorStyle } from "@/styles/forms";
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
  time: "Start time (Lagos)",
  hours: "Duration in hours",
  venue: "Venue and city",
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
  const [checking, check] = useState(false);
  const busy = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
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
      date: "",
      hours: "4",
      dress: "",
      notes: "",
    },
  });
  const service = useWatch({ control, name: "service" });
  const date = useWatch({ control, name: "date" });
  const data = getValues();
  function go(n: number) {
    report("");
    set(n);
    heading.current?.focus();
  }
  async function next() {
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
      if (step === 1) {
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
            report(
              "That team size is unavailable. Change the time or number of ushers.",
            );
            return;
          }
        } catch (e) {
          report(
            e instanceof RequestProblem
              ? e.message
              : "Couldn’t check availability. Please try again.",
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
  if (receipt) return <Receipt receipt={receipt} />;
  return (
    <div className={wrap + " mb-24 grid gap-8 lg:grid-cols-[1fr_2fr]"}>
      <ol className="flex flex-wrap gap-4 self-start bg-black p-6 lg:flex-col lg:gap-8 lg:p-9">
        {headings.map((h, i) => (
          <li
            key={h}
            aria-current={i === step ? "step" : undefined}
            className="text-sm text-white/75 aria-[current=step]:font-bold aria-[current=step]:text-white"
          >
            0{i + 1} / {h}
          </li>
        ))}
      </ol>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void next();
        }}
        className="min-w-0 border-t border-black/30 pt-6"
      >
        <h2
          ref={heading}
          tabIndex={-1}
          className="mb-6 font-bold text-4xl focus:outline-none"
        >
          {headings[step]}
        </h2>
        <fieldset disabled={pending || checking}>
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            {step === 3 ? (
              <>
                <p role="status">
                  Sending saves your details for review. This request does not
                  reserve your date.
                </p>
                {groups.map((fields, i) => (
                  <section key={i} className="border-t border-black/20 pt-5">
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className={label}>{headings[i]}</h3>
                      <button
                        type="button"
                        className="underline"
                        onClick={() => go(i)}
                      >
                        Edit {headings[i]}
                      </button>
                    </div>
                    <dl>
                      {fields.map((k) => (
                        <div key={k} className="grid grid-cols-2 gap-3 py-2">
                          <dt>{labels[k]}</dt>
                          <dd className="wrap-anywhere">
                            {k === "service"
                              ? serviceById(data.service)?.name
                              : data[k] || "—"}
                          </dd>
                        </div>
                      ))}
                    </dl>
                    {i === 0 && <p>Ends in Lagos on {endTime(data)}</p>}
                  </section>
                ))}
              </>
            ) : (
              groups[step].map((k) => (
                <div key={k}>
                  {k === "service" ? (
                    <fieldset>
                      <legend className="mb-3 font-semibold">Service</legend>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {services.map((s) => (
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
                            className="border border-black/20 p-3 text-sm"
                          >
                            {s.name}
                          </motion.button>
                        ))}
                      </div>
                    </fieldset>
                  ) : k === "date" ? (
                    <fieldset>
                      <legend className="mb-2 font-semibold">Event date</legend>
                      <Calendar
                        value={date}
                        onChange={(v) =>
                          setValue("date", v, { shouldValidate: true })
                        }
                      />
                    </fieldset>
                  ) : (
                    <label className="block font-semibold">
                      {labels[k]}
                      <input
                        {...register(k)}
                        className={fieldStyle}
                        type={
                          k === "time"
                            ? "time"
                            : k === "email"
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
                  {errors[k] && (
                    <span role="alert" className={errorStyle}>
                      {errors[k]?.message}
                    </span>
                  )}
                </div>
              ))
            )}
          </motion.div>
          {error && (
            <p role="alert" className={errorStyle}>
              {error}
            </p>
          )}
          <div className="mt-8 flex items-center justify-between">
            {step > 0 && (
              <button
                type="button"
                className="underline"
                onClick={() => go(step - 1)}
              >
                Back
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
                    : "Continue"}
              </Button>
            )}
          </div>
        </fieldset>
      </form>
    </div>
  );
}
