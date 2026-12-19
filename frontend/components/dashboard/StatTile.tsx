import type { LucideIcon } from "lucide-react";
import { Odometer } from "@/components/ui/Odometer";

type Tone = "neutral" | "success" | "danger";

const TONES: Record<Tone, string> = {
  neutral: "bg-surface text-brand ring-1 ring-line",
  success: "bg-safe-soft text-safe",
  danger: "bg-danger-soft text-danger",
};

interface StatTileProps {
  icon: LucideIcon;
  label: string;
  value: number;
  format: (value: number) => string;
  hint: string;
  tone?: Tone;
}

export function StatTile({
  icon: Icon,
  label,
  value,
  format,
  hint,
  tone = "neutral",
}: StatTileProps) {
  return (
    <div className="rounded-xl border border-line bg-bg-soft/60 p-3.5">
      <div className="flex items-center gap-2">
        <span className={`grid size-7 shrink-0 place-items-center rounded-lg ${TONES[tone]}`}>
          <Icon className="size-4" aria-hidden />
        </span>
        <p className="text-xs font-medium leading-tight text-ink-soft">{label}</p>
      </div>
      <p className="mt-2.5 text-[1.6rem] font-bold leading-none tracking-[-0.03em] text-ink-strong">
        <Odometer value={value} format={format} />
      </p>
      <p className="mt-1.5 text-xs text-muted">{hint}</p>
    </div>
  );
}
