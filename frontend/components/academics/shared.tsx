"use client";

import { useState, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Odometer } from "@/components/ui/Odometer";

export function formatGpa(value: number): string {
  return value.toFixed(2);
}

export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function Panel({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className="rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-bold tracking-[-0.02em] text-ink-strong">{title}</h2>
          {description ? <p className="mt-0.5 text-[13px] text-ink-soft">{description}</p> : null}
        </div>
        {actions}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function Result({ label, value, note }: { label: string; value: number | null; note: string }) {
  return (
    <div aria-live="polite" className="rounded-2xl bg-deep p-4 text-on-deep sm:p-5">
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-on-deep-soft">{label}</p>
      <p className="mt-1 text-4xl font-bold leading-none tracking-[-0.03em]">
        {value === null ? "—" : <Odometer value={value} format={formatGpa} />}
      </p>
      <p className="mt-2 text-[13px] text-on-deep-soft">{note}</p>
    </div>
  );
}

/** Two-step action, so one stray click cannot wipe or replace entries. */
export function ConfirmButton({
  label,
  confirmLabel,
  onConfirm,
  icon,
  variant = "ghost",
  ariaLabel,
}: {
  label: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  icon?: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  ariaLabel?: string;
}) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <Button variant={variant} size="sm" aria-label={ariaLabel} onClick={() => setConfirming(true)}>
        {icon}
        {label}
      </Button>
    );
  }
  return (
    <div role="group" aria-label={confirmLabel} className="flex flex-wrap items-center gap-2">
      <Button
        variant="danger"
        size="sm"
        onClick={() => {
          onConfirm();
          setConfirming(false);
        }}
      >
        {confirmLabel}
      </Button>
      <Button variant="secondary" size="sm" onClick={() => setConfirming(false)}>
        Cancel
      </Button>
    </div>
  );
}

export function ResetButton({ label, onReset }: { label: string; onReset: () => void }) {
  return (
    <ConfirmButton
      label={label}
      confirmLabel="Confirm reset"
      onConfirm={onReset}
      icon={<RotateCcw className="size-3.5" aria-hidden />}
    />
  );
}
