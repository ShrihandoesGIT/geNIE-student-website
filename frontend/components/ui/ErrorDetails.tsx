import type { ErrorPresentation } from "@/lib/api/errors";

/**
 * Explains an error in three parts: what happened, why, and what to do next.
 * `compact` is used inside the login alert; the full version sits in the error card.
 */
export function ErrorDetails({
  error,
  compact = false,
}: {
  error: ErrorPresentation;
  compact?: boolean;
}) {
  return (
    <div className={compact ? "space-y-1 text-[13px] leading-relaxed" : "space-y-2.5 text-sm leading-relaxed"}>
      <p className={compact ? "text-danger" : "text-ink-soft"}>{error.happened}</p>
      <p className={compact ? "text-danger/90" : "text-ink-soft"}>
        <span className={`font-semibold ${compact ? "text-danger" : "text-ink-strong"}`}>Why: </span>
        {error.why}
      </p>
      <p className={compact ? "text-ink" : "text-ink"}>
        <span className="font-semibold text-ink-strong">Next step: </span>
        {error.fix}
      </p>
      {error.detail ? (
        <p className={compact ? "text-danger/90" : "text-ink-soft"}>
          <span className={`font-semibold ${compact ? "text-danger" : "text-ink-strong"}`}>
            Server message:{" "}
          </span>
          <span className="[overflow-wrap:anywhere]">{error.detail}</span>
        </p>
      ) : null}
    </div>
  );
}
