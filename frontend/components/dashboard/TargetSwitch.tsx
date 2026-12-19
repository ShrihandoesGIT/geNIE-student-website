"use client";

import { motion } from "framer-motion";
import type { AttendanceTarget } from "@/lib/types";

const OPTIONS: { value: AttendanceTarget; label: string }[] = [
  { value: 85, label: "85% target" },
  { value: 75, label: "75% target" },
];

interface TargetSwitchProps {
  value: AttendanceTarget;
  onChange: (value: AttendanceTarget) => void;
  disabled?: boolean;
}

/** Sliding pill selector. Changing the target never makes a network request. */
export function TargetSwitch({ value, onChange, disabled = false }: TargetSwitchProps) {
  return (
    <div
      role="group"
      aria-label="Attendance target"
      aria-disabled={disabled || undefined}
      className="inline-flex w-full rounded-full border border-line bg-bg-soft p-1 sm:w-auto"
    >
      {OPTIONS.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={`relative flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-full px-4 text-[13px] font-semibold outline-none transition-colors focus-visible:ring-4 focus-visible:ring-accent/30 disabled:cursor-not-allowed disabled:opacity-55 sm:flex-none ${
              active ? "text-on-deep" : "text-ink-soft hover:text-ink"
            }`}
          >
            {active && !disabled ? (
              <motion.span
                layoutId="target-switch-pill"
                className="absolute inset-0 rounded-full bg-deep shadow-[0_6px_16px_-8px_rgba(32,56,46,0.8)]"
                transition={{ type: "spring", bounce: 0.16, duration: 0.4 }}
              />
            ) : null}
            {active && disabled ? (
              <span className="absolute inset-0 rounded-full bg-ink/10" aria-hidden />
            ) : null}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              <span
                className={`size-1.5 rounded-full ${
                  active && !disabled ? "bg-accent" : "bg-transparent"
                }`}
                aria-hidden
              />
              {option.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
