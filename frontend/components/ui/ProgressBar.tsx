"use client";

import { motion } from "framer-motion";
import type { AttendanceStatus } from "@/lib/types";

interface ProgressBarProps {
  value: number;
  tone: AttendanceStatus;
  label: string;
}

const TONE_FILL: Record<AttendanceStatus, string> = {
  safe: "bg-safe",
  below: "bg-danger",
  none: "bg-transparent",
};

export function ProgressBar({ value, tone, label }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      aria-label={label}
      className="h-2 w-full overflow-hidden rounded-full bg-line-strong/35"
    >
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: clamped / 100 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className={`h-full w-full origin-left rounded-full ${TONE_FILL[tone]}`}
      />
    </div>
  );
}
