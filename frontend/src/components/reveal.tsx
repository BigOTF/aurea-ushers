"use client";
import { motion } from "framer-motion";
export function Reveal({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ y: 18 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
    >
      {children}
    </motion.div>
  );
}
