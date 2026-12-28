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
export const dateKey = (date: Date) => date.toLocaleDateString("sv-SE");
export const lagosToday = () =>
  new Date().toLocaleDateString("sv-SE", { timeZone: "Africa/Lagos" });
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
      className="w-fit max-w-full"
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
          root: "relative",
          nav: "absolute right-0 top-0 flex",
          button_next: "p-2",
          button_previous: "p-2 disabled:opacity-30",
          month_caption: "flex h-11 items-center font-semibold",
          weekday: "py-2 text-xs",
          day_button: "size-9 sm:size-11 disabled:opacity-25 hover:bg-black/10",
          selected: "bg-black text-white",
          today: "underline underline-offset-4",
        }}
      />
    </motion.div>
  );
}
