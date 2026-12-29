"use client";
import { motion } from "framer-motion";
import { Dialog, RadioGroup } from "radix-ui";
import { Clock3 } from "lucide-react";
import { useState } from "react";
import { Button } from "./button";
import { Modal } from "./modal";
import { fieldStyle } from "@/styles/forms";
const two = (n: number) => String(n).padStart(2, "0");
function split(value: string) {
  const [h, m] = value.split(":").map(Number);
  return [two(h % 12 || 12), two(m), h >= 12 ? "PM" : "AM"];
}
function Clock({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const [initialHour, initialMinute, initialPeriod] = split(value || "12:00");
  const [hour, setHour] = useState(initialHour);
  const [minute, setMinute] = useState(initialMinute);
  const [period, setPeriod] = useState(initialPeriod);
  const valid = +hour >= 1 && +hour <= 12 && minute !== "" && +minute < 60;
  const time =
    two((Number(hour) % 12) + (period === "PM" ? 12 : 0)) + ":" + two(+minute);
  return (
    <div className="pt-1">
      <div className="mb-5 text-sm font-bold">Start time</div>
      <div className="flex items-end justify-between gap-2">
        {[hour, minute].map((v, i) => {
          const change = i ? setMinute : setHour;
          const name = i ? "Minute" : "Hour";
          return (
            <label
              key={name}
              className="min-w-0 flex-1 text-center text-xs font-semibold text-neutral-600"
            >
              {name}
              <input
                aria-label={name}
                aria-invalid={
                  i ? minute === "" || +minute > 59 : +hour < 1 || +hour > 12
                }
                inputMode="numeric"
                autoComplete="off"
                value={v}
                onFocus={(e) => e.target.select()}
                onChange={(e) => {
                  const next = e.target.value;
                  if (/^\d{0,2}$/.test(next)) {
                    change(next);
                    if (!i && next.length === 2 && +next <= 12 && +next > 0)
                      e.target
                        .closest("[role=dialog]")
                        ?.querySelector<HTMLInputElement>("[aria-label=Minute]")
                        ?.focus();
                  }
                }}
                onBlur={() => {
                  change((current) => (current ? two(+current) : current));
                }}
                className="mt-2 h-20 w-full rounded-xl bg-neutral-100 text-center text-3xl font-bold text-black tabular-nums outline-offset-2 focus:outline-2 aria-invalid:ring-1 aria-invalid:ring-red-700"
              />
            </label>
          );
        })}
        <RadioGroup.Root
          aria-label="Period"
          value={period}
          onValueChange={setPeriod}
          className="grid h-20 rounded-xl bg-neutral-100 p-1"
        >
          {["AM", "PM"].map((p) => (
            <RadioGroup.Item asChild key={p} value={p}>
              <motion.button
                type="button"
                animate={{
                  backgroundColor: p === period ? "#111" : "#f5f5f5",
                  color: p === period ? "#fff" : "#111",
                }}
                transition={{ duration: 0.4 }}
                className="rounded-lg px-3 text-sm font-bold"
              >
                {p}
              </motion.button>
            </RadioGroup.Item>
          ))}
        </RadioGroup.Root>
      </div>
      <div className="my-4 grid grid-cols-4 gap-2">
        {["00", "15", "30", "45"].map((m) => (
          <motion.button
            key={m}
            type="button"
            aria-label={m + " minutes"}
            aria-pressed={minute === m}
            onClick={() => setMinute(m)}
            whileTap={{ scale: 0.94 }}
            className="rounded-lg border border-neutral-200 py-2 text-sm font-semibold aria-pressed:border-black aria-pressed:bg-neutral-100"
          >
            :{m}
          </motion.button>
        ))}
      </div>
      {!valid && (
        <p role="alert" className="mb-3 text-sm text-red-700">
          Use 1–12 for hours and 00–59 for minutes.
        </p>
      )}
      <Dialog.Close asChild>
        <Button
          disabled={!valid}
          type="button"
          className="w-full"
          onClick={() => onChange(time)}
        >
          Set time
        </Button>
      </Dialog.Close>
    </div>
  );
}
export function TimePicker({
  value,
  onChange,
  invalid,
}: {
  value: string;
  onChange: (v: string) => void;
  invalid: boolean;
}) {
  const [hour, minute, period] = split(value || "12:00");
  return (
    <div>
      <span id="start-label" className="text-sm font-bold">
        Start time
      </span>
      <Modal
        compact
        title="Start time"
        trigger={
          <button
            type="button"
            aria-labelledby="start-label start-value"
            data-invalid={invalid}
            aria-describedby={invalid ? "error-time" : undefined}
            className={
              fieldStyle +
              " cursor-pointer text-left data-[invalid=true]:border-red-700"
            }
          >
            <span className="flex items-center justify-between gap-1">
              <span id="start-value" className="text-sm tabular-nums">
                {value ? hour + ":" + minute + " " + period : "Set time"}
              </span>
              <Clock3 size={17} aria-hidden />
            </span>
          </button>
        }
      >
        <Clock value={value} onChange={onChange} />
      </Modal>
    </div>
  );
}
