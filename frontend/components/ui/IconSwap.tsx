"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";

/** Crossfades and de-blurs an icon when `swapKey` changes. Keeps a stable box size. */
export function IconSwap({
  swapKey,
  children,
  className = "size-[18px]",
}: {
  swapKey: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={`relative grid place-items-center ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={swapKey}
          initial={{ opacity: 0, scale: 0.65, filter: "blur(5px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, scale: 0.65, filter: "blur(5px)" }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="grid place-items-center"
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
