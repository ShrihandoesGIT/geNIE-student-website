"use client";

import { useEffect, useRef } from "react";
import { animate, useReducedMotion } from "framer-motion";

interface OdometerProps {
  value: number;
  /** Stable formatter, for example formatPercent or formatInteger. */
  format: (value: number) => string;
  className?: string;
  duration?: number;
}

/**
 * Animates a number from its last shown value to the new value.
 * Screen readers get the final value once; the animated copy is hidden.
 */
export function Odometer({ value, format, className = "", duration = 0.85 }: OdometerProps) {
  const nodeRef = useRef<HTMLSpanElement>(null);
  const previousRef = useRef(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    const node = nodeRef.current;
    if (!node) return;

    if (reduce) {
      node.textContent = format(value);
      previousRef.current = value;
      return;
    }

    const from = previousRef.current;
    const controls = animate(from, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        node.textContent = format(latest);
        previousRef.current = latest;
      },
    });
    return () => controls.stop();
  }, [value, format, reduce, duration]);

  return (
    <span className={`tabular-nums ${className}`}>
      <span className="sr-only">{format(value)}</span>
      <span ref={nodeRef} aria-hidden="true">
        {format(0)}
      </span>
    </span>
  );
}
