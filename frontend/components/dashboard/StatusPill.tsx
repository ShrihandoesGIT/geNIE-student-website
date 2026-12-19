import { CircleAlert, CircleCheck, CircleMinus, type LucideIcon } from "lucide-react";
import type { AttendanceStatus, AttendanceTarget } from "@/lib/types";

interface StatusPillProps {
  status: AttendanceStatus;
  target?: AttendanceTarget;
  className?: string;
}

const META: Record<
  AttendanceStatus,
  { label: string; icon: LucideIcon; className: string }
> = {
  safe: {
    label: "Safe",
    icon: CircleCheck,
    className: "bg-safe-soft text-safe ring-1 ring-safe/25",
  },
  below: {
    label: "Below target",
    icon: CircleAlert,
    className: "bg-danger-soft text-danger ring-1 ring-danger/25",
  },
  none: {
    label: "No classes yet",
    icon: CircleMinus,
    className: "bg-surface-2 text-muted ring-1 ring-line-strong",
  },
};

export function StatusPill({ status, target, className = "" }: StatusPillProps) {
  const meta = META[status];
  const Icon = meta.icon;

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${meta.className} ${className}`}
    >
      <Icon className="size-3.5" aria-hidden />
      {meta.label}
      {target && status !== "none" ? (
        <span className="font-medium opacity-75">· {target}%</span>
      ) : null}
    </span>
  );
}
