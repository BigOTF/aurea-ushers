"use client";
import { Dialog } from "radix-ui";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
export function Modal({
  trigger,
  title,
  children,
  wide = false,
}: {
  trigger: React.ReactElement;
  title: string;
  children: React.ReactNode;
  wide?: boolean;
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
                  "fixed inset-0 z-50 m-auto h-fit max-h-[90dvh] w-[90%] max-w-md overflow-auto bg-ivory p-6",
                  wide && "max-w-5xl",
                )}
              >
                <div className="mb-5 flex items-center justify-between">
                  <Dialog.Title className="font-serif text-3xl">
                    {title}
                  </Dialog.Title>
                  <Dialog.Close aria-label="Close" className="p-2">
                    <X />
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
