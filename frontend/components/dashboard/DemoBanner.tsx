import { FlaskConical } from "lucide-react";

export function DemoBanner() {
  return (
    <div className="flex flex-col gap-2.5 rounded-2xl border border-line bg-surface px-4 py-3.5 shadow-card sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent-soft text-brand">
          <FlaskConical className="size-4" aria-hidden />
        </span>
        <div>
          <p className="text-sm font-semibold text-ink-strong">
            Demo data — not your real attendance
          </p>
          <p className="mt-0.5 text-[13px] leading-relaxed text-ink-soft">
            These numbers are mock values for design review. Real Contineo data appears once the
            live API is connected.
          </p>
        </div>
      </div>
      <span className="ml-11 inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-brand sm:ml-0 sm:self-center">
        <span className="size-1.5 rounded-full bg-accent" aria-hidden />
        Mock mode
      </span>
    </div>
  );
}
