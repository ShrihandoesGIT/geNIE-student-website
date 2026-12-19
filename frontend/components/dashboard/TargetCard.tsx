"use client";

import { Info, Target } from "lucide-react";
import { Odometer } from "@/components/ui/Odometer";
import { formatInteger } from "@/lib/format";
import type { AttendanceSummary, AttendanceTarget } from "@/lib/types";
import { TargetSwitch } from "./TargetSwitch";

interface TargetCardProps {
  target: AttendanceTarget;
  onTargetChange: (target: AttendanceTarget) => void;
  summary: AttendanceSummary;
}

export function TargetCard({ target, onTargetChange, summary }: TargetCardProps) {
  return (
    <section
      data-tour="target"
      aria-labelledby="target-heading"
      className="flex h-full flex-col rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="target-heading" className="text-base font-bold tracking-[-0.02em] text-ink-strong">
            Attendance target
          </h2>
          <p className="mt-0.5 text-[13px] text-ink-soft">Pick the minimum you want to keep.</p>
        </div>
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-2 text-brand">
          <Target className="size-[18px]" aria-hidden />
        </span>
      </div>

      <div className="mt-5">
        <TargetSwitch value={target} onChange={onTargetChange} />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-safe-soft p-3.5 ring-1 ring-safe/20">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-safe">
            <span className="size-1.5 rounded-full bg-safe" aria-hidden />
            Safe subjects
          </p>
          <p className="mt-1.5 text-2xl font-bold text-safe">
            <Odometer value={summary.safeSubjects} format={formatInteger} />
            <span className="ml-1 text-sm font-medium opacity-70">of {summary.subjectCount}</span>
          </p>
        </div>
        <div className="rounded-xl bg-danger-soft p-3.5 ring-1 ring-danger/20">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-danger">
            <span className="size-1.5 rounded-full bg-danger" aria-hidden />
            Below target
          </p>
          <p className="mt-1.5 text-2xl font-bold text-danger">
            <Odometer value={summary.belowSubjects} format={formatInteger} />
            <span className="ml-1 text-sm font-medium opacity-70">of {summary.subjectCount}</span>
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-bg-soft px-3.5 py-3 text-[13px] leading-relaxed text-ink-soft">
        <Info className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
        <p>
          <span className="font-semibold text-ink-strong">Safe bunks</span> are classes you can
          skip and stay at the target.{" "}
          <span className="font-semibold text-ink-strong">Classes needed</span> are the classes to
          attend without a break to reach it.
        </p>
      </div>
    </section>
  );
}
