import type { AttendanceCredentials, AttendanceData } from "@/lib/types";
import { validateCredentials } from "@/lib/validation";
import { API_CONFIG } from "./config";
import { logResponseMeta } from "./diagnostics";
import { AttendanceApiError, type AttendanceErrorCode } from "./errors";
import { mapAttendanceResponse } from "./mapper";
import { validateAttendanceData } from "./validateAttendanceData";

export interface RequestOptions {
  signal?: AbortSignal;
  timeoutMs?: number;
}

/** One automatic retry, only when the request cannot have reached the backend. */
const MAX_ATTEMPTS = 2;
const RETRY_DELAY_MS = 1_500;

const HTML_CONTENT_TYPE = /text\/html|application\/xhtml\+xml/i;
const HTML_BODY = /^\s*<(?:!doctype|html|head|body)\b/i;

const WAKE_PATTERN =
  /wak(?:e|ing)|sleep|starting|start(?:ed|ing)?\s+up|cold\s*start|boot|restart|initiali[sz]/i;
const UNAVAILABLE_PATTERN =
  /unavailable|overload|maintenance|temporarily down|busy|too many|rate[- ]?limit|try again later/i;
const CREDENTIAL_PATTERN =
  /login failed|sign[- ]?in failed|invalid (?:credentials|usn|dob|date of birth|password|last ?4|details)|incorrect (?:usn|dob|date of birth|password|last ?4|details|credentials)|authentication failed|wrong (?:usn|dob|date of birth|password|last ?4|details)|could not verify/i;

/** Error codes the backend sends when Contineo itself is the problem. */
const PORTAL_CODES = new Set([
  "PORTAL_CHANGED",
  "SESSION_EXPIRED",
  "PORTAL_UNREACHABLE",
  "PORTAL_TIMEOUT",
]);

function isGatewayStatus(status: number): boolean {
  return status === 502 || status === 503 || status === 504 || (status >= 520 && status <= 529);
}

function isWakeGatewayStatus(status: number): boolean {
  return status === 502 || status === 503 || (status >= 520 && status <= 523);
}

/** Removes unsafe content (tags, control characters) and limits length. */
function cleanServerMessage(raw: string): string | undefined {
  const cleaned = raw
    .replace(/<[^>]*>/g, " ")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return undefined;
  return cleaned.length > 200 ? `${cleaned.slice(0, 197)}...` : cleaned;
}

/**
 * Reads a safe error message from a backend error body.
 * Prefers a JSON string field (error, message, detail).
 * Falls back to short plain text. Ignores HTML pages.
 */
function readServerMessage(bodyText: string): {
  message?: string;
  fromJson: boolean;
  code?: string;
} {
  const trimmed = bodyText.trim();
  if (!trimmed) return { fromJson: false };
  if (HTML_CONTENT_TYPE.test(trimmed) || HTML_BODY.test(trimmed)) return { fromJson: false };

  try {
    const parsed: unknown = JSON.parse(trimmed);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      const record = parsed as Record<string, unknown>;
      const code = typeof record.code === "string" ? record.code : undefined;
      for (const key of ["error", "message", "detail"]) {
        const value = record[key];
        if (typeof value === "string") {
          const message = cleanServerMessage(value);
          if (message) return { message, fromJson: true, code };
        }
      }
    }
    return { fromJson: true };
  } catch {
    // Not JSON. Plain text is safe only when it is short and has no HTML tags.
    if (/<[a-z!/]/i.test(trimmed)) return { fromJson: false };
    return { message: cleanServerMessage(trimmed), fromJson: false };
  }
}

/**
 * Turns a non-2xx HTTP response into the correct error category.
 * - 401/403 become INVALID_CREDENTIALS only when the backend message confirms
 *   a credential problem. Otherwise they are HTTP_CLIENT_ERROR.
 * - 5xx responses are never classified as network errors.
 */
function errorForHttp(
  status: number,
  contentType: string,
  bodyText: string,
): AttendanceApiError {
  const { message: serverMessage, fromJson, code } = readServerMessage(bodyText);
  const base = { status, serverMessage };

  if (code && PORTAL_CODES.has(code)) {
    return new AttendanceApiError("PORTAL_UNAVAILABLE", "The portal could not be read.", {
      ...base,
      retryable: true,
    });
  }
  if (code === "RATE_LIMITED") {
    return new AttendanceApiError("RATE_LIMITED", "Too many attempts.", {
      ...base,
      retryable: false,
    });
  }

  if (status === 408) {
    return new AttendanceApiError("REQUEST_TIMEOUT", `The server returned status ${status}.`, {
      ...base,
      retryable: true,
    });
  }

  if (status === 401 || status === 403) {
    if (serverMessage && CREDENTIAL_PATTERN.test(serverMessage)) {
      return new AttendanceApiError("INVALID_CREDENTIALS", "The portal rejected these details.", {
        ...base,
        retryable: false,
      });
    }
    // Status alone does not prove the student details are wrong.
    return new AttendanceApiError("HTTP_CLIENT_ERROR", `The server returned status ${status}.`, {
      ...base,
      retryable: false,
    });
  }

  if (status === 429) {
    return new AttendanceApiError("BACKEND_UNAVAILABLE", "The server is rate limited.", {
      ...base,
      retryable: true,
    });
  }

  if (status >= 400 && status < 500) {
    return new AttendanceApiError("HTTP_CLIENT_ERROR", `The server returned status ${status}.`, {
      ...base,
      retryable: false,
    });
  }

  if (status >= 500) {
    if (isGatewayStatus(status)) {
      if (serverMessage && WAKE_PATTERN.test(serverMessage)) {
        return new AttendanceApiError("BACKEND_WAKING_UP", "The server is starting up.", {
          ...base,
          retryable: true,
        });
      }
      if (fromJson && serverMessage) {
        if (UNAVAILABLE_PATTERN.test(serverMessage)) {
          return new AttendanceApiError("BACKEND_UNAVAILABLE", "The server is unavailable.", {
            ...base,
            retryable: true,
          });
        }
        return new AttendanceApiError("HTTP_SERVER_ERROR", `The server returned status ${status}.`, {
          ...base,
          retryable: true,
        });
      }
      // No JSON app message: a proxy or host page (empty, HTML or plain text).
      // 502/503/520-523 mean the host is starting. 504/524/529 mean it is down.
      if (isWakeGatewayStatus(status)) {
        return new AttendanceApiError("BACKEND_WAKING_UP", "The server is not ready yet.", {
          ...base,
          retryable: true,
        });
      }
      return new AttendanceApiError("BACKEND_UNAVAILABLE", "The server is unavailable.", {
        ...base,
        retryable: true,
      });
    }
    return new AttendanceApiError("HTTP_SERVER_ERROR", `The server returned status ${status}.`, {
      ...base,
      retryable: true,
    });
  }

  return new AttendanceApiError("UNKNOWN_ERROR", `Unexpected status ${status}.`, {
    ...base,
    retryable: true,
  });
}

/**
 * Each POST signs in to the portal, and repeated sign-ins may lock an account. So retry
 * only when the host says it did not pass the request on: 503, 521 or 523 while waking.
 * A dropped connection or a 502/504 can happen after the backend has already signed in,
 * so those are left to the manual "Try again" button.
 */
function shouldAutoRetry(error: AttendanceApiError): boolean {
  if (!error.retryable || error.code !== "BACKEND_WAKING_UP") return false;
  return error.status === 503 || error.status === 521 || error.status === 523;
}

/** True when the payload has no data at all (empty body, {}, [] or null). */
function isEmptyPayload(payload: unknown): boolean {
  if (payload === null || payload === undefined) return true;
  if (typeof payload === "string") return payload.trim().length === 0;
  if (Array.isArray(payload)) return payload.length === 0;
  if (typeof payload === "object") return Object.keys(payload).length === 0;
  return false;
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

/** Turns a thrown fetch error into an AttendanceApiError. Caller aborts stay raw. */
function normalizeNetworkError(error: unknown, signal: AbortSignal): unknown {
  if (signal.aborted || isAbortError(error)) return error;
  if (error instanceof AttendanceApiError) return error;
  if (error instanceof TypeError) {
    return new AttendanceApiError("NETWORK_ERROR", "Could not reach the attendance server.", {
      retryable: true,
    });
  }
  return new AttendanceApiError("UNKNOWN_ERROR", "Unexpected error while contacting the server.", {
    retryable: true,
  });
}

function waitBeforeRetry(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

let warmUpStarted = false;

/**
 * Sends one credential-free GET /health request to wake a sleeping free-tier server
 * while the student fills in the form. Fire and forget: the result is ignored and
 * no error is shown. Safe to call more than once; only the first call sends a request.
 */
export function warmUpBackend(): void {
  if (API_CONFIG.useMockData || warmUpStarted || typeof window === "undefined") return;
  warmUpStarted = true;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), API_CONFIG.timeoutMs);
  fetch(`${API_CONFIG.baseUrl}/health`, {
    method: "GET",
    headers: { Accept: "application/json" },
    cache: "no-store",
    signal: controller.signal,
  })
    .catch(() => {
      // A failed wake-up is not an error. The real request reports problems.
    })
    .finally(() => clearTimeout(timer));
}

/**
 * Sends the credentials and returns the parsed JSON payload.
 * Retries once only for transient errors. Never parses the payload shape here.
 */
async function requestPayload(
  credentials: AttendanceCredentials,
  signal: AbortSignal,
  isTimedOut: () => boolean,
): Promise<unknown> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    try {
      const response = await fetch(`${API_CONFIG.baseUrl}/attendance`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        // Exact backend contract: usn, dob (YYYY-MM-DD), last4, id_type.
        body: JSON.stringify({
          usn: credentials.usn,
          dob: credentials.dob,
          last4: credentials.last4,
          id_type: credentials.id_type,
        }),
        signal,
        cache: "no-store",
      });

      const contentType = response.headers.get("content-type") ?? "";
      const body = await response.text();
      logResponseMeta({
        status: response.status,
        contentType,
        bodyLength: body.length,
      });

      if (!response.ok) {
        throw errorForHttp(response.status, contentType, body);
      }

      if (!body.trim()) {
        throw new AttendanceApiError("EMPTY_ATTENDANCE", "The server sent an empty reply.", {
          status: response.status,
          retryable: true,
        });
      }

      if (HTML_CONTENT_TYPE.test(contentType) || HTML_BODY.test(body.trim())) {
        throw new AttendanceApiError(
          "NON_JSON_RESPONSE",
          "The server sent a webpage instead of data.",
          { status: response.status, retryable: true },
        );
      }

      let payload: unknown;
      try {
        payload = JSON.parse(body);
      } catch {
        throw new AttendanceApiError(
          "NON_JSON_RESPONSE",
          "The server reply is not JSON.",
          { status: response.status, retryable: true },
        );
      }

      if (isEmptyPayload(payload)) {
        throw new AttendanceApiError(
          "EMPTY_ATTENDANCE",
          "The server reply has no attendance data.",
          { status: response.status, retryable: true },
        );
      }

      return payload;
    } catch (error) {
      if (signal.aborted || isAbortError(error)) throw error;

      const normalized = normalizeNetworkError(error, signal);
      lastError = normalized;

      const canRetry =
        attempt < MAX_ATTEMPTS &&
        !isTimedOut() &&
        normalized instanceof AttendanceApiError &&
        shouldAutoRetry(normalized);

      if (!canRetry) throw normalized;

      await waitBeforeRetry(RETRY_DELAY_MS, signal);
    }
  }

  throw lastError;
}

/**
 * Calls POST {baseUrl}/attendance with the student's details.
 *
 * - The whole call has one time limit (default 90 s, one shared budget for retries).
 * - A timeout never becomes "invalid credentials". Only a confirmed credential
 *   rejection from the portal maps to INVALID_CREDENTIALS.
 * - Invalid credentials, client errors and unsupported replies are never retried.
 * - The UI never reads raw JSON. Only the mapper knows the backend shape.
 *
 * Privacy: credentials go only into this request body. They are never logged,
 * cached or written to browser storage. This function logs nothing.
 */
export async function fetchAttendance(
  credentials: AttendanceCredentials,
  options: RequestOptions = {},
): Promise<AttendanceData> {
  const issue = validateCredentials(credentials);
  if (issue) {
    throw new AttendanceApiError("HTTP_CLIENT_ERROR", issue, { retryable: false });
  }

  const { signal, timeoutMs = API_CONFIG.timeoutMs } = options;
  const controller = new AbortController();
  let didTimeOut = false;

  const timer = setTimeout(() => {
    didTimeOut = true;
    controller.abort();
  }, timeoutMs);

  const abortFromCaller = () => controller.abort(signal?.reason);
  if (signal?.aborted) {
    abortFromCaller();
  } else {
    signal?.addEventListener("abort", abortFromCaller, { once: true });
  }

  try {
    const payload = await requestPayload(credentials, controller.signal, () => didTimeOut);
    let mapped: AttendanceData;
    try {
      mapped = mapAttendanceResponse(payload);
    } catch (mapError) {
      if (mapError instanceof AttendanceApiError) throw mapError;
      throw new AttendanceApiError(
        "UNSUPPORTED_RESPONSE",
        "The server reply format is not recognised.",
        { retryable: false },
      );
    }
    return validateAttendanceData(mapped);
  } catch (error) {
    if (error instanceof AttendanceApiError) throw error;
    if (didTimeOut) {
      throw new AttendanceApiError("REQUEST_TIMEOUT", "The request exceeded the time limit.", {
        retryable: true,
      });
    }
    // Caller cancelled (for example, the user left the page). Let callers ignore it.
    if (signal?.aborted) throw error;
    if (error instanceof TypeError) {
      throw new AttendanceApiError("NETWORK_ERROR", "Could not reach the attendance server.", {
        retryable: true,
      });
    }
    throw new AttendanceApiError("UNKNOWN_ERROR", "Unexpected error while contacting the server.", {
      retryable: true,
    });
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", abortFromCaller);
  }
}

export type { AttendanceErrorCode };
