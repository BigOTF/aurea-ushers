"use client";
import { useRef, type ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
export function ScrollPhoto({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-5%", "5%"]);
  return (
    <div ref={ref} className={"relative overflow-hidden " + className}>
      <motion.div
        className="absolute -inset-y-[7%] inset-x-0"
        style={{ y: reduced ? 0 : y }}
      >
        {children}
      </motion.div>
    </div>
  );
}
