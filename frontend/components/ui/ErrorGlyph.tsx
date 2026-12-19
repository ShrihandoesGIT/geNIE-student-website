import {
  CircleAlert,
  FileCode,
  FileQuestion,
  FileWarning,
  Hourglass,
  Inbox,
  KeyRound,
  ServerCrash,
  ServerOff,
  TimerOff,
  TriangleAlert,
  WifiOff,
  type LucideProps,
} from "lucide-react";
import type { ComponentType } from "react";
import type { ErrorIconKey } from "@/lib/api/errors";

const ICONS: Record<ErrorIconKey, ComponentType<LucideProps>> = {
  credentials: KeyRound,
  form: CircleAlert,
  server: ServerOff,
  waking: Hourglass,
  timeout: TimerOff,
  network: WifiOff,
  empty: Inbox,
  unmapped: FileQuestion,
  nonJson: FileCode,
  serverError: ServerCrash,
  invalidData: FileWarning,
  unknown: TriangleAlert,
};

export function ErrorGlyph({ icon, ...props }: { icon: ErrorIconKey } & LucideProps) {
  const Icon = ICONS[icon];
  return <Icon aria-hidden {...props} />;
}
