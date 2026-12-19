"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronDown, ShieldCheck } from "lucide-react";
import { Odometer } from "@/components/ui/Odometer";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { buildSubjectStats, termOutlook } from "@/lib/attendance";
import { formatClassCount, formatInteger, formatPercent } from "@/lib/format";
import type { AttendanceTarget, SubjectAttendance, UnavailableSubject } from "@/lib/types";
import { StatusPill } from "./StatusPill";

interface SubjectCardProps {
  subject: SubjectAttendance;
  target: AttendanceTarget;
  index?: number;
}

const cardVariants = {
  hidden: { opacity: 0, y: 18 },
  show: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1] as const,
      delay: Math.min(index, 5) * 0.05,
    },
  }),
};

export function SubjectCard({ subject, target, index = 0 }: SubjectCardProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const stats = buildSubjectStats(subject, target);
  const isEmpty = stats.status === "none";
  const isSafe = stats.status === "safe";
  const outlook = termOutlook(stats.attended, stats.conducted, subject.remaining, target);
  const unreachable = outlook !== null && !outlook.reachable;

  const percentColor = isEmpty ? "text-muted" : isSafe ? "text-safe" : "text-danger";

  let advice: string;
  if (isEmpty) {
    advice = "No classes have been conducted in this subject yet. Numbers will appear after your first class is recorded.";
  } else if (unreachable) {
    advice = `${target}% can no longer be reached this term. Attending every remaining class gives ${formatPercent(outlook.bestPercent)}.`;
  } else if (isSafe) {
    advice =
      stats.safeBunks > 0
        ? `You can miss up to ${formatClassCount(stats.safeBunks)} in this subject and stay at or above ${target}%.`
        : `You are on the ${target}% line. Missing the next class would put this subject below target.`;
  } else {
    advice = `Attend the next ${formatClassCount(stats.classesNeeded)} without a break to reach ${target}%.`;
  }

  return (
    <motion.article
      custom={index}
      variants={cardVariants}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.12 }}
      className={`flex flex-col rounded-2xl border bg-surface p-5 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-lift ${
        open
          ? "border-accent/55 shadow-[0_0_0_1px_rgba(183,71,50,0.22),0_18px_40px_-24px_rgba(32,56,46,0.5)]"
          : "border-line shadow-card"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {stats.code ? (
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
              {stats.code}
            </p>
          ) : null}
          <h3
            className={`text-[15px] font-semibold leading-snug tracking-[-0.01em] text-ink-strong ${
              stats.code ? "mt-1" : ""
            }`}
          >
            {stats.name}
          </h3>
        </div>
        {isEmpty ? (
          <span className="shrink-0 text-[1.45rem] font-bold leading-none text-muted">—</span>
        ) : (
          <Odometer
            value={stats.percentage}
            format={formatPercent}
            className={`shrink-0 text-[1.45rem] font-bold leading-none tracking-[-0.03em] ${percentColor}`}
          />
        )}
      </div>

      <div className="mt-4">
        <ProgressBar
          value={stats.percentage}
          tone={stats.status}
          label={
            isEmpty
              ? `${stats.name} attendance: no classes yet`
              : `${stats.name} attendance`
          }
        />
        <div className="mt-2 flex items-center justify-between gap-2 text-[12.5px] text-ink-soft">
          <span>
            {isEmpty ? (
              "No classes conducted yet"
            ) : (
              <>
                <span className="font-semibold text-ink-strong">{stats.attended}</span> of{" "}
                {stats.conducted} classes attended
              </>
            )}
          </span>
          <span className="shrink-0 tabular-nums">{target}% target</span>
        </div>
      </div>

      <div className="mt-3.5">
        <StatusPill status={stats.status} target={target} />
        {unreachable ? (
          <p className="mt-2 text-[12.5px] font-semibold text-danger">
            {target}% is out of reach this term (best {formatPercent(outlook.bestPercent)}).
          </p>
        ) : null}
      </div>

      <div className="mt-auto pt-4">
        <div className="grid grid-cols-2 gap-3 border-t border-line pt-3.5">
          <div>
            <p className="flex items-center gap-1 text-[11.5px] font-medium text-muted">
              <ShieldCheck className="size-3.5" aria-hidden />
              Safe bunks left
            </p>
            <p
              className={`mt-0.5 text-lg font-bold ${
                stats.safeBunks > 0 ? "text-safe" : "text-muted"
              }`}
            >
              <Odometer value={stats.safeBunks} format={formatInteger} />
            </p>
          </div>
          <div>
            <p className="flex items-center gap-1 text-[11.5px] font-medium text-muted">
              <ArrowUpRight className="size-3.5" aria-hidden />
              Classes needed
            </p>
            <p
              className={`mt-0.5 text-lg font-bold ${
                stats.classesNeeded > 0 ? "text-danger" : "text-muted"
              }`}
            >
              <Odometer value={stats.classesNeeded} format={formatInteger} />
            </p>
          </div>
        </div>

        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={`${open ? "Hide" : "View"} breakdown for ${stats.name}`}
          onClick={() => setOpen((value) => !value)}
          className="mt-3 inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full text-[12.5px] font-semibold text-brand outline-none transition hover:bg-bg-soft focus-visible:ring-4 focus-visible:ring-accent/25"
        >
          {open ? "Hide breakdown" : "View breakdown"}
          <motion.span
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ duration: 0.25 }}
            className="grid place-items-center"
          >
            <ChevronDown className="size-4" aria-hidden />
          </motion.span>
        </button>
      </div>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={panelId}
            key="breakdown"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="space-y-3 rounded-xl bg-bg-soft/70 p-4 text-[13px] leading-relaxed text-ink-soft">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="text-[11px] font-medium text-muted">Attended</p>
                  <p className="mt-0.5 text-base font-bold tabular-nums text-ink-strong">
                    {stats.attended}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-muted">Missed</p>
                  <p className="mt-0.5 text-base font-bold tabular-nums text-ink-strong">
                    {isEmpty ? "—" : stats.missed}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-muted">Conducted</p>
                  <p className="mt-0.5 text-base font-bold tabular-nums text-ink-strong">
                    {stats.conducted}
                  </p>
                </div>
              </div>
              {subject.remaining !== undefined ? (
                <p className="border-t border-line pt-3">
                  <span className="font-semibold text-ink-strong">
                    {formatClassCount(subject.remaining)} remaining.
                  </span>{" "}
                  {outlook?.reachable
                    ? `Attend at least ${outlook.mustAttend} of them to finish at ${target}% or more.`
                    : ""}
                </p>
              ) : null}
              <p className="border-t border-line pt-3">
                <span className="font-semibold text-ink-strong">At {target}%: </span>
                {advice}
              </p>
              <p className="text-[12px] text-muted">
                {isEmpty
                  ? "Safe bunks and classes needed are 0 until classes are conducted."
                  : `Calculated from ${stats.attended} attended out of ${stats.conducted} conducted.`}
              </p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.article>
  );
}

export function UnavailableSubjectCard({ subject }: { subject: UnavailableSubject }) {
  return (
    <article className="flex flex-col rounded-2xl border border-line bg-surface p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {subject.code ? (
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
              {subject.code}
            </p>
          ) : null}
          <h3
            className={`text-[15px] font-semibold leading-snug tracking-[-0.01em] text-ink-strong ${
              subject.code ? "mt-1" : ""
            }`}
          >
            {subject.name}
          </h3>
        </div>
        <span className="shrink-0 text-[1.45rem] font-bold leading-none text-muted">—</span>
      </div>
      <p className="mt-4 text-[13px] leading-relaxed text-ink-soft">
        Attendance could not be read from Contineo. Refresh to try again, or check the portal.
      </p>
    </article>
  );
}
