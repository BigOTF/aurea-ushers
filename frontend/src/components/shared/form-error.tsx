import { CircleAlert } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
export function FormError({
  field,
  message,
  children,
}: {
  field?: string;
  message?: string;
  children?: React.ReactNode;
}) {
  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.div
          key={message}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.4 }}
          className="overflow-hidden sm:col-span-2"
        >
          <div
            role="alert"
            id={field ? "error-" + field : undefined}
            className={
              field
                ? "mt-2 flex gap-2 text-sm leading-5 text-red-800"
                : "mt-5 flex gap-3 rounded-lg border border-neutral-300 bg-neutral-50 p-4 text-sm leading-6"
            }
          >
            <CircleAlert aria-hidden size={16} className="mt-0.5 shrink-0" />
            <div>
              {message}
              {children}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
