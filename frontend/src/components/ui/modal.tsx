"use client";
import { Dialog } from "radix-ui";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/utils/cn";
export function Modal({
  trigger,
  title,
  children,
  wide = false,
  compact = false,
}: {
  trigger: React.ReactElement;
  title: string;
  children: React.ReactNode;
  wide?: boolean;
  compact?: boolean;
}) {
  const [open, set] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={set}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                className="fixed inset-0 z-40 bg-black/60"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            </Dialog.Overlay>
            <Dialog.Content aria-describedby={undefined} asChild>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                className={cn(
                  "fixed inset-0 z-50 m-auto h-fit max-h-[90dvh] w-[90%] max-w-md overflow-auto rounded-2xl bg-white p-6",
                  wide && "max-w-5xl",
                  compact && "max-w-[19rem] rounded-2xl p-4",
                )}
              >
                <div
                  className={
                    compact
                      ? "absolute right-3 top-2"
                      : "mb-5 flex items-center justify-between"
                  }
                >
                  <Dialog.Title
                    className={compact ? "sr-only" : "font-bold text-3xl"}
                  >
                    {title}
                  </Dialog.Title>
                  <Dialog.Close
                    aria-label="Close"
                    className="rounded-full bg-neutral-100 p-2 transition-colors hover:bg-neutral-200"
                  >
                    <X size={compact ? 18 : 24} />
                  </Dialog.Close>
                </div>
                {children}
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
