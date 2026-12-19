import type { ReactNode } from "react";
import {
  ArrowUpRight,
  BookOpen,
  CalendarCheck2,
  CircleAlert,
  CircleCheck,
  CircleMinus,
  ShieldCheck,
} from "lucide-react";
import { Odometer } from "@/components/ui/Odometer";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { formatClassCount, formatInteger, formatPercent } from "@/lib/format";
import type { AttendanceSummary, AttendanceTarget } from "@/lib/types";
import { StatTile } from "./StatTile";
import { StatusPill } from "./StatusPill";

interface OverallCardProps {
  summary: AttendanceSummary;
  target: AttendanceTarget;
  /** Changes after a successful refresh to pulse the card once. */
  pulseToken?: number;
}

export function OverallCard({ summary, target, pulseToken = 0 }: OverallCardProps) {
  const isSafe = summary.status === "safe";
  const isEmpty = summary.status === "none";
  const difference = Math.round(Math.abs(summary.percentage - target) * 10) / 10;

  let message: ReactNode;
  if (isEmpty) {
    message = (
      <>
        No classes have been conducted yet. Your status and safe bunk count will appear after
        your first class is recorded.
      </>
    );
  } else if (!isSafe) {
    message = (
      <>
        You are <strong>{formatPercent(difference)}</strong> below the {target}% target. Attend
        the next <strong>{formatClassCount(summary.classesNeeded)}</strong> without a break to
        get back on target.
      </>
    );
  } else if (summary.safeBunks > 0) {
    message = (
      <>
        You are <strong>{formatPercent(difference)}</strong> above the {target}% target. You can
        skip up to <strong>{formatClassCount(summary.safeBunks)}</strong> and stay on target.
      </>
    );
  } else {
    message = (
      <>
        You are right on the {target}% target. Attend the next class to build a small buffer.
      </>
    );
  }

  const percentColor = isSafe
    ? "text-safe"
    : isEmpty
      ? "text-muted"
      : "text-danger";

  const stripColor = isSafe
    ? "bg-safe-soft text-ink"
    : isEmpty
      ? "bg-bg-soft text-ink-soft"
      : "bg-danger-soft text-ink";

  const StripIcon = isSafe ? CircleCheck : isEmpty ? CircleMinus : CircleAlert;
  const iconColor = isSafe ? "text-safe" : isEmpty ? "text-muted" : "text-danger";

  return (
    <section
      aria-labelledby="overall-heading"
      className="relative flex h-full flex-col rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6"
    >
      {pulseToken > 0 ? (
        <span
          key={pulseToken}
          aria-hidden
          className="animate-[confirm-pulse_0.9s_ease-out_forwards] pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-accent"
        />
      ) : null}

      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="overall-heading" className="text-base font-bold tracking-[-0.02em] text-ink-strong">
            Overall attendance
          </h2>
          <p className="mt-0.5 text-[13px] text-ink-soft">
            All subjects combined · target {target}%
          </p>
        </div>
        <StatusPill status={summary.status} target={target} />
      </div>

      <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:gap-8">
        <ProgressRing
          value={summary.percentage}
          tone={summary.status}
          size={168}
          stroke={13}
          label={
            isEmpty
              ? "Overall attendance: no classes conducted yet"
              : `Overall attendance ${formatPercent(summary.percentage)}`
          }
        >
          {isEmpty ? (
            <span className="text-[2rem] font-bold leading-none text-muted">—</span>
          ) : (
            <Odometer
              value={summary.percentage}
              format={formatPercent}
              className={`text-[1.9rem] font-bold leading-none tracking-[-0.04em] ${percentColor}`}
            />
          )}
          <span className="mt-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-muted">
            Overall
          </span>
        </ProgressRing>

        <div
          data-tour="bunk-stats"
          className="grid w-full flex-1 grid-cols-2 gap-3 rounded-xl"
        >
          <StatTile
            icon={CalendarCheck2}
            label="Classes attended"
            value={summary.attended}
            format={formatInteger}
            hint={`of ${summary.conducted} conducted`}
          />
          <StatTile
            icon={BookOpen}
            label="Classes conducted"
            value={summary.conducted}
            format={formatInteger}
            hint={`across ${summary.subjectCount} subjects`}
          />
          <StatTile
            icon={ShieldCheck}
            label="Safe bunks left"
            value={summary.safeBunks}
            format={formatInteger}
            hint={`at ${target}% target`}
            tone={summary.safeBunks > 0 ? "success" : "neutral"}
          />
          <StatTile
            icon={ArrowUpRight}
            label="Classes needed"
            value={summary.classesNeeded}
            format={formatInteger}
            hint={`to reach ${target}%`}
            tone={summary.classesNeeded > 0 ? "danger" : "neutral"}
          />
        </div>
      </div>

      <div
        className={`mt-6 flex items-start gap-2.5 rounded-xl px-4 py-3 text-[13px] leading-relaxed ${stripColor}`}
      >
        <StripIcon className={`mt-0.5 size-4 shrink-0 ${iconColor}`} aria-hidden />
        <p>{message}</p>
      </div>
    </section>
  );
}
