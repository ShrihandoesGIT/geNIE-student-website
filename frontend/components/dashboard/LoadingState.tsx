"use client";

import { motion } from "framer-motion";
import { Loader2, Power } from "lucide-react";

interface LoadingStateProps {
  wakingUp: boolean;
}

export function LoadingState({ wakingUp }: LoadingStateProps) {
  return (
    <div className="space-y-6" aria-busy="true" aria-live="polite">
      <div className="flex items-start gap-3 rounded-2xl border border-line bg-surface px-4 py-4 shadow-card">
        <span
          className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg ${
            wakingUp ? "bg-accent-soft text-brand" : "bg-surface-2 text-brand"
          }`}
        >
          {wakingUp ? (
            <Power className="size-4" aria-hidden />
          ) : (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink-strong">
            {wakingUp ? "Still working..." : "Fetching your attendance"}
          </p>
          <p className="mt-0.5 text-[13px] leading-relaxed text-ink-soft">
            {wakingUp
              ? "Contineo is read one subject at a time. If the server was asleep, this can take up to 90 seconds."
              : "GeNIE is checking Contineo for your latest subject records."}
          </p>
          {wakingUp ? (
            <p className="mt-1 text-[12.5px] text-muted">
              Keep this tab open. Your attendance will appear as soon as the server replies.
            </p>
          ) : null}
          <div className="mt-3 h-1 w-full max-w-xs overflow-hidden rounded-full bg-line-strong/30">
            <motion.div
              className="h-full w-1/3 rounded-full bg-accent"
              animate={{ x: ["-110%", "320%"] }}
              transition={{ repeat: Infinity, duration: 1.3, ease: "easeInOut" }}
            />
          </div>
        </div>
      </div>

      <div className="animate-pulse space-y-6">
        <div className="rounded-3xl bg-deep/90 p-5 sm:p-7">
          <div className="h-3 w-28 rounded-full bg-white/15" />
          <div className="mt-4 h-8 w-64 max-w-full rounded-lg bg-white/15" />
          <div className="mt-3 h-5 w-40 rounded-full bg-white/10" />
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="space-y-2">
                <div className="h-3 w-16 rounded-full bg-white/10" />
                <div className="h-6 w-12 rounded-lg bg-white/15" />
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          <div className="rounded-2xl border border-line bg-surface p-6 shadow-card lg:col-span-8">
            <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-8">
              <div className="size-[168px] shrink-0 rounded-full border-[13px] border-line/60" />
              <div className="grid w-full flex-1 grid-cols-2 gap-3">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-[104px] rounded-xl border border-line bg-bg-soft/60"
                  />
                ))}
              </div>
            </div>
            <div className="mt-6 h-11 rounded-xl bg-bg-soft" />
          </div>
          <div className="rounded-2xl border border-line bg-surface p-6 shadow-card lg:col-span-4">
            <div className="h-5 w-36 rounded-full bg-line-strong/40" />
            <div className="mt-5 h-11 w-full rounded-full bg-bg-soft" />
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="h-[88px] rounded-xl bg-bg-soft" />
              <div className="h-[88px] rounded-xl bg-bg-soft" />
            </div>
            <div className="mt-5 h-20 rounded-xl bg-bg-soft" />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-[268px] rounded-2xl border border-line bg-surface shadow-card"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
