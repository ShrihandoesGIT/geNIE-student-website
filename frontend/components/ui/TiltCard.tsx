"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

/**
 * Subtle cursor-velocity tilt for decorative or preview surfaces only.
 * Mouse only, small angles, springs back on leave, off under reduced motion.
 */
export function TiltCard({
  children,
  className = "",
  maxTilt = 7,
}: {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const last = useRef({ x: 0, time: 0 });
  const rotateXSource = useMotionValue(0);
  const rotateYSource = useMotionValue(0);
  const rotateX = useSpring(rotateXSource, { stiffness: 180, damping: 18, mass: 0.4 });
  const rotateY = useSpring(rotateYSource, { stiffness: 180, damping: 18, mass: 0.4 });

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    if (reduce || event.pointerType !== "mouse") return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    const now = performance.now();
    const dt = Math.max(8, now - last.current.time);
    const velocityX = (event.clientX - last.current.x) / dt;
    last.current = { x: event.clientX, time: now };
    const velocityBoost = Math.max(-2.5, Math.min(2.5, velocityX * 1.5));
    rotateYSource.set(nx * maxTilt * 1.2 + velocityBoost);
    rotateXSource.set(-ny * maxTilt);
  }

  function handleLeave() {
    rotateXSource.set(0);
    rotateYSource.set(0);
  }

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={className}
      style={{ perspective: 1000 }}
    >
      <motion.div
        style={
          reduce
            ? undefined
            : { rotateX, rotateY, transformStyle: "preserve-3d" }
        }
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}
