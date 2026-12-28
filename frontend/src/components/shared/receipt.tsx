import { motion } from "framer-motion";
import type { Receipt as Confirmation } from "@/services/api";
export function Receipt({ receipt }: { receipt: Confirmation }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      role="status"
      className="mx-auto mb-24 max-w-xl space-y-5 bg-black p-8 text-white"
    >
      <h2 className="text-3xl font-bold">
        {receipt.status === "requested"
          ? "Booking request received"
          : "Submission received"}
      </h2>
      {receipt.status === "requested" && (
        <p>
          Our team will review staffing and prepare a quote. Your date is still
          open until we confirm it.
        </p>
      )}
      <p>
        Save your reference{" "}
        <span className="block mt-2 font-mono wrap-anywhere">
          {receipt.reference}
        </span>
      </p>
    </motion.section>
  );
}
