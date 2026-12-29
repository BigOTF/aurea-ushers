import { useState } from "react";
import { motion } from "framer-motion";
import { Calendar } from "@/components/ui/calendar";
import { TimePicker } from "@/components/ui/time-picker";
import { Button } from "@/components/ui/button";
import { fieldStyle } from "@/styles/forms";
import { dayOf } from "@/utils/shifts";
import type { Enquiry, Run } from "@/types/operations";
export function Changes({ item, run }: { item: Enquiry; run: Run }) {
  const [mode, change] = useState("");
  const [date, setDate] = useState(dayOf(item.start!));
  const [time, setTime] = useState(
    new Date(item.start!).toLocaleTimeString("en-GB", {
      timeZone: "Africa/Lagos",
      hour: "2-digit",
      minute: "2-digit",
    }),
  );
  const common = {
    reference: item.reference,
    revision: item.revision,
    status: item.status,
  };
  if (!mode)
    return (
      <div className="flex flex-wrap gap-5 border-t border-neutral-200 pt-5 text-sm font-bold">
        <button onClick={() => change("move")}>Reschedule</button>
        <button className="text-red-800" onClick={() => change("cancel")}>
          Cancel booking
        </button>
      </div>
    );
  return (
    <motion.form
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="space-y-4 rounded-lg border p-4"
      onSubmit={(ev) => {
        ev.preventDefault();
        if (mode === "move")
          run({ ...common, action: "reschedule", date, time });
        else
          run({
            ...common,
            action: "cancel",
            reason: String(new FormData(ev.currentTarget).get("reason")),
          });
      }}
    >
      {mode === "move" ? (
        <>
          <h3 className="text-lg font-bold">Move event · {date}</h3>
          <Calendar value={date} onChange={setDate} />
          <TimePicker value={time} onChange={setTime} invalid={false} />
          <p className="text-sm">
            Lagos time. Duration and assigned ushers stay the same.
          </p>
        </>
      ) : (
        <>
          <label className="block text-sm font-bold">
            Cancellation reason
            <textarea
              required
              minLength={3}
              maxLength={500}
              name="reason"
              className={fieldStyle}
            />
          </label>
          <p>
            This will release the team and queue a cancellation notice. The
            reason stays internal.
          </p>
        </>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <Button>
          {mode === "move" ? "Save new time" : "Confirm cancellation"}
        </Button>
        <button type="button" onClick={() => change("")}>
          Keep booking
        </button>
      </div>
    </motion.form>
  );
}
