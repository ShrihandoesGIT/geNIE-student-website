import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  hint?: string;
  action?: ReactNode;
  compact?: boolean;
  className?: string;
}

/** Teaches the student what happened and what to do next. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  hint,
  action,
  compact = false,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center rounded-2xl border border-dashed border-line-strong bg-surface/70 px-5 text-center ${
        compact ? "py-8" : "py-12"
      } ${className}`}
    >
      <span
        className={`grid place-items-center rounded-2xl bg-surface-2 text-brand ${
          compact ? "size-11" : "size-14"
        }`}
      >
        <Icon className={compact ? "size-5" : "size-6"} aria-hidden />
      </span>
      <h3 className="mt-4 text-base font-bold tracking-[-0.015em] text-ink-strong">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-ink-soft">{description}</p>
      {hint ? (
        <p className="mt-2 max-w-md text-[13px] leading-relaxed text-muted">{hint}</p>
      ) : null}
      {action ? (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">{action}</div>
      ) : null}
    </div>
  );
}
