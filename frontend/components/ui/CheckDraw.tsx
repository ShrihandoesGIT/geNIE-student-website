"use client";

import { motion, useReducedMotion } from "framer-motion";

/** A tick that draws itself. Used to confirm a completed action. */
export function CheckDraw({ className = "size-4" }: { className?: string }) {
  const reduce = useReducedMotion();

  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <motion.path
        d="M4.5 12.5l5 5L19.5 6.5"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduce ? false : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}
