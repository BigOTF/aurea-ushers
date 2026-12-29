"use client";
import { DayPicker, DayButton, type DayButtonProps } from "react-day-picker";
import { motion } from "framer-motion";
import { useState } from "react";
function Day(props: DayButtonProps) {
  return (
    <motion.div
      whileTap={{ scale: 0.87 }}
      animate={{ scale: props.modifiers.selected ? 1.08 : 1 }}
    >
      <DayButton
        {...props}
        aria-label={props.day.date.toLocaleDateString("en-GB", {
          day: "numeric",
          month: "long",
          year: "numeric",
          weekday: "long",
        })}
      />
    </motion.div>
  );
}
import { dateKey, lagosToday } from "@/utils/dates";
export function Calendar({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const today = new Date(lagosToday() + "T12:00");
  const selected = value ? new Date(value + "T12:00") : undefined;
  const [month, set] = useState(selected ?? today);
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full min-w-0 rounded-2xl border border-neutral-200 px-3 py-2"
    >
      <DayPicker
        mode="single"
        today={today}
        month={month}
        onMonthChange={set}
        selected={selected}
        startMonth={today}
        disabled={{ before: today }}
        onSelect={(day) => day && onChange(dateKey(day))}
        components={{
          DayButton: Day,
          CaptionLabel: ({ children }) => (
            <motion.span
              key={month.toISOString()}
              initial={{ opacity: 0, x: 6 }}
              animate={{ opacity: 1, x: 0 }}
            >
              {children}
            </motion.span>
          ),
        }}
        classNames={{
          root: "relative w-full",
          month_grid: "w-full table-fixed text-sm",
          day: "text-center",
          nav: "absolute right-0 top-0 flex",
          button_next: "rounded-full hover:bg-neutral-100 p-2",
          button_previous:
            "rounded-full hover:bg-neutral-100 p-2 disabled:opacity-30",
          month_caption: "flex h-11 items-center font-semibold",
          weekday: "py-2 text-xs text-neutral-600",
          day_button:
            "mx-auto grid h-10 w-full max-w-10 place-items-center rounded-full disabled:opacity-30 enabled:cursor-pointer enabled:hover:bg-neutral-100",
          selected:
            "[&_button]:bg-black [&_button]:text-white [&_button:enabled:hover]:bg-neutral-800",
          today: "underline underline-offset-4",
        }}
      />
    </motion.div>
  );
}
