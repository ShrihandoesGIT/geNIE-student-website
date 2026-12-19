"use client";

import { useEffect, useRef } from "react";
import { ArrowLeft, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ErrorDetails } from "@/components/ui/ErrorDetails";
import { ErrorGlyph } from "@/components/ui/ErrorGlyph";
import type { AttendanceErrorCode, ErrorPresentation } from "@/lib/api/errors";

export interface DashboardError extends ErrorPresentation {
  code: AttendanceErrorCode;
}

interface ErrorStateProps {
  error: DashboardError;
  onRetry: () => void;
  onSignOut: () => void;
}

export function ErrorState({ error, onRetry, onSignOut }: ErrorStateProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  // The Retry button unmounts when the error shows. Move focus to the error
  // card so focus is not lost and the alert is announced.
  useEffect(() => {
    cardRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div
      ref={cardRef}
      role="alert"
      tabIndex={-1}
      className="mx-auto max-w-lg rounded-3xl border border-line bg-surface px-6 py-10 text-center shadow-card outline-none focus-visible:ring-4 focus-visible:ring-accent/25 sm:px-10"
    >
      <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-danger-soft text-danger">
        <ErrorGlyph icon={error.icon} className="size-5" />
      </span>
      <h1 className="mt-5 text-xl font-bold tracking-[-0.02em] text-ink-strong">{error.title}</h1>

      <div className="mt-4 rounded-2xl bg-bg-soft px-4 py-3.5 text-left">
        <ErrorDetails error={error} />
      </div>

      <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
        {error.canRetry ? (
          <Button onClick={onRetry} magnetic>
            <RotateCw className="size-4" aria-hidden />
            Try again
          </Button>
        ) : null}
        <Button variant={error.canRetry ? "secondary" : "primary"} onClick={onSignOut}>
          <ArrowLeft className="size-4" aria-hidden />
          Back to sign in
        </Button>
      </div>

      <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
        Error code · {error.code}
      </p>
    </div>
  );
}
