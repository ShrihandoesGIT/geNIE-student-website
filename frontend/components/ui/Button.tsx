"use client";

import { type ComponentProps, type MouseEvent } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-deep text-on-deep shadow-[0_10px_26px_-14px_rgba(32,56,46,0.8)] hover:bg-deep-2 hover:shadow-[0_0_0_1px_rgba(183,71,50,0.4),0_14px_30px_-14px_rgba(32,56,46,0.85)] focus-visible:ring-accent/35",
  secondary:
    "border border-line-strong bg-surface text-ink hover:border-brand/45 hover:bg-surface-2 focus-visible:ring-accent/30",
  ghost:
    "text-ink-soft hover:bg-ink/5 hover:text-ink focus-visible:ring-accent/25",
  danger:
    "border border-danger/30 bg-surface text-danger hover:border-danger/50 hover:bg-danger-soft focus-visible:ring-danger/25",
};

const SIZES: Record<Size, string> = {
  sm: "h-10 gap-1.5 rounded-full px-3.5 text-[13px]",
  md: "h-11 gap-2 rounded-full px-4 text-sm",
  lg: "h-12 gap-2 rounded-full px-5 text-[15px]",
};

type MotionSafeButtonProps = Omit<
  ComponentProps<"button">,
  "onAnimationStart" | "onAnimationEnd" | "onDrag" | "onDragStart" | "onDragEnd" | "style"
>;

interface ButtonProps extends MotionSafeButtonProps {
  variant?: Variant;
  size?: Size;
  /** Subtle cursor attraction. Desktop mouse only, small distance. */
  magnetic?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  type = "button",
  className = "",
  magnetic = false,
  children,
  ...props
}: ButtonProps) {
  const reduce = useReducedMotion();
  const xSource = useMotionValue(0);
  const ySource = useMotionValue(0);
  const x = useSpring(xSource, { stiffness: 240, damping: 20, mass: 0.4 });
  const y = useSpring(ySource, { stiffness: 240, damping: 20, mass: 0.4 });

  function handleMove(event: MouseEvent<HTMLButtonElement>) {
    if (!magnetic || reduce) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    xSource.set(Math.max(-5, Math.min(5, dx * 0.14)));
    ySource.set(Math.max(-4, Math.min(4, dy * 0.18)));
  }

  function handleLeave() {
    xSource.set(0);
    ySource.set(0);
  }

  return (
    <motion.button
      type={type}
      style={magnetic && !reduce ? { x, y } : undefined}
      whileTap={reduce ? undefined : { scale: 0.975 }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`inline-flex cursor-pointer items-center justify-center font-semibold tracking-[-0.01em] outline-none transition-[background-color,border-color,color,box-shadow] duration-150 focus-visible:ring-4 disabled:pointer-events-none disabled:opacity-55 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
