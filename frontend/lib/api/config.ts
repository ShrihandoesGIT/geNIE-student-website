/**
 * API configuration. Values marked NEXT_PUBLIC_ are read at build time.
 * Only public, non-secret values belong here.
 */
function readTimeoutMs(): number {
  const parsed = Number(process.env.NEXT_PUBLIC_API_TIMEOUT_MS);
  if (Number.isFinite(parsed) && parsed >= 5_000) return Math.min(parsed, 120_000);
  return 90_000;
}

const TIMEOUT_MS = readTimeoutMs();

export const API_CONFIG = {
  /** Backend base URL. Override with NEXT_PUBLIC_API_BASE_URL. */
  baseUrl: (
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://nie-attendance-api.onrender.com"
  ).replace(/\/+$/, ""),
  /** Total time limit for one attendance request. The free server can take 30-50 s to wake up. */
  timeoutMs: TIMEOUT_MS,
  /** After this delay the UI shows the "waking up the server" message. */
  wakingUpAfterMs: Math.min(2_500, Math.max(400, Math.floor(TIMEOUT_MS / 4))),
  /**
   * Demo data is shown only in development, and only with
   * NEXT_PUBLIC_ATTENDANCE_MODE=mock. Everything else calls the backend.
   */
  useMockData:
    process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_ATTENDANCE_MODE === "mock",
  /**
   * Local diagnostics only. Prints a redacted response shape (key names, types,
   * array lengths; no values) to the browser console. Always off in production.
   */
  diagnosticsEnabled:
    process.env.NODE_ENV !== "production" &&
    process.env.NEXT_PUBLIC_ATTENDANCE_DIAGNOSTICS === "1",
} as const;

/**
 * Options for the "ID type" field. Values must match VALID_ID_TYPES in the backend.
 */
export const ID_TYPE_OPTIONS = [
  { value: "1", label: "Father Mobile Last 4 Digits" },
  { value: "2", label: "Mother Mobile Last 4 Digits" },
  { value: "5", label: "Guardian Mobile Last 4 Digits" },
] as const;
