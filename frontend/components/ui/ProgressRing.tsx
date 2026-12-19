"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import type { AttendanceStatus } from "@/lib/types";

interface ProgressRingProps {
  value: number;
  tone: AttendanceStatus;
  size?: number;
  stroke?: number;
  /** Accessible description, for example "Overall attendance 82.9%". */
  label: string;
  children?: ReactNode;
}

const TONE_STROKE: Record<AttendanceStatus, string> = {
  safe: "stroke-safe",
  below: "stroke-danger",
  none: "stroke-line-strong",
};

export function ProgressRing({
  value,
  tone,
  size = 168,
  stroke = 13,
  label,
  children,
}: ProgressRingProps) {
  const clamped = Math.min(100, Math.max(0, value));
  const center = size / 2;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / 100);
  const showHead = clamped > 0.4 && tone !== "none";
  const headAngle = (clamped / 100) * 2 * Math.PI;
  const headX = center + radius * Math.cos(headAngle);
  const headY = center + radius * Math.sin(headAngle);
  const startX = center + radius;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        role="img"
        aria-label={label}
      >
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-line-strong opacity-45"
        />
        <motion.circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className={TONE_STROKE[tone]}
        />
        {showHead ? (
          <>
            <motion.circle
              r={stroke * 0.3}
              fill="var(--surface)"
              initial={{ cx: startX, cy: center }}
              animate={{ cx: headX, cy: headY }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            />
            <motion.circle
              r={stroke * 0.19}
              fill="var(--accent)"
              initial={{ cx: startX, cy: center }}
              animate={{ cx: headX, cy: headY }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            />
          </>
        ) : null}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {children}
      </div>
    </div>
  );
}
