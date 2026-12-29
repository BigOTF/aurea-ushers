"use client";
import { motion } from "framer-motion";
import { Dialog, RadioGroup } from "radix-ui";
import { Clock3 } from "lucide-react";
import { useState } from "react";
import { Button } from "./button";
import { Modal } from "./modal";
import { fieldStyle } from "@/styles/forms";
const two = (n: number) => String(n).padStart(2, "0");
const hours = Array.from({ length: 12 }, (_, i) => two(i + 1));
const minutes = Array.from({ length: 60 }, (_, i) => two(i));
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
  const [parts, set] = useState(() => split(value || "12:00"));
  return (
    <>
      <div className="mb-6 text-center text-4xl font-bold tabular-nums">
        {parts[0]}:{parts[1]} {parts[2]}
      </div>
      <div className="grid grid-cols-3 gap-3">
        {[hours, minutes, ["AM", "PM"]].map((items, i) => {
          const name = ["Hour", "Minute", "Period"][i];
          return (
            <div key={name}>
              <p className="mb-2 text-center text-sm font-semibold text-neutral-600">
                {name}
              </p>
              <RadioGroup.Root
                aria-label={name}
                value={parts[i]}
                onValueChange={(v) =>
                  set(parts.map((p, j) => (i === j ? v : p)))
                }
                className="grid max-h-[min(30dvh,15rem)] gap-1 overflow-y-auto overscroll-contain rounded-xl bg-neutral-100 p-1"
              >
                {items.map((item) => (
                  <RadioGroup.Item key={item} value={item} asChild>
                    <motion.button
                      type="button"
                      ref={(node) => {
                        if (node && item === parts[i])
                          node.scrollIntoView({ block: "nearest" });
                      }}
                      initial={false}
                      animate={{
                        backgroundColor:
                          item === parts[i] ? "#111111" : "#f5f5f5",
                        color: item === parts[i] ? "#ffffff" : "#171717",
                      }}
                      transition={{ duration: 0.4 }}
                      whileTap={{ scale: 0.96 }}
                      className="h-11 cursor-pointer rounded-lg font-semibold tabular-nums hover:underline focus-visible:outline-2 focus-visible:-outline-offset-2"
                    >
                      {item}
                    </motion.button>
                  </RadioGroup.Item>
                ))}
              </RadioGroup.Root>
            </div>
          );
        })}
      </div>
      <Dialog.Close asChild>
        <Button
          type="button"
          className="mt-6 w-full"
          onClick={() =>
            onChange(
              two((Number(parts[0]) % 12) + (parts[2] === "PM" ? 12 : 0)) +
                ":" +
                parts[1],
            )
          }
        >
          Set time
        </Button>
      </Dialog.Close>
    </>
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
        Start time (Lagos)
      </span>
      <Modal
        title="Start time in Lagos"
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
