import { API_CONFIG } from "./config";

export type AttendanceErrorCode =
  | "INVALID_CREDENTIALS"
  | "BACKEND_UNAVAILABLE"
  | "BACKEND_WAKING_UP"
  | "PORTAL_UNAVAILABLE"
  | "RATE_LIMITED"
  | "NETWORK_ERROR"
  | "REQUEST_TIMEOUT"
  | "HTTP_SERVER_ERROR"
  | "HTTP_CLIENT_ERROR"
  | "NON_JSON_RESPONSE"
  | "UNSUPPORTED_RESPONSE"
  | "EMPTY_ATTENDANCE"
  | "INVALID_ATTENDANCE_DATA"
  | "UNKNOWN_ERROR";

export class AttendanceApiError extends Error {
  readonly code: AttendanceErrorCode;
  readonly status?: number;
  readonly retryable: boolean;
  /** Safe, cleaned text from the backend error body, when one exists. */
  readonly serverMessage?: string;

  constructor(
    code: AttendanceErrorCode,
    message: string,
    options: { status?: number; retryable?: boolean; serverMessage?: string } = {},
  ) {
    super(message);
    this.name = "AttendanceApiError";
    this.code = code;
    this.status = options.status;
    this.retryable = options.retryable ?? false;
    this.serverMessage = options.serverMessage;
  }
}

export type ErrorIconKey =
  | "credentials"
  | "form"
  | "server"
  | "waking"
  | "timeout"
  | "network"
  | "empty"
  | "unmapped"
  | "nonJson"
  | "serverError"
  | "invalidData"
  | "unknown";

export interface ErrorPresentation {
  title: string;
  /** What happened. */
  happened: string;
  /** Why it may have happened. */
  why: string;
  /** What the student can do next. */
  fix: string;
  icon: ErrorIconKey;
  /** True when retrying the same request can succeed without changing the details. */
  canRetry: boolean;
  /** Safe backend error text, shown only when the server sent one. */
  detail?: string;
}

const PRESENTATION: Record<AttendanceErrorCode, Omit<ErrorPresentation, "detail">> = {
  INVALID_CREDENTIALS: {
    title: "Details could not be verified",
    happened: "The attendance portal rejected the supplied details.",
    why: "The USN, date of birth, last four digits or ID type does not match your student record.",
    fix: "Verify your USN, date of birth, last four digits and ID type, then submit again.",
    icon: "credentials",
    canRetry: false,
  },
  BACKEND_UNAVAILABLE: {
    title: "Attendance server unavailable",
    happened: "The attendance server could not complete the request.",
    why: "The free server may be overloaded, restarting, or briefly down.",
    fix: "Wait a few seconds and try again. If it keeps failing, use the official Contineo portal for now.",
    icon: "server",
    canRetry: true,
  },
  BACKEND_WAKING_UP: {
    title: "Server is waking up",
    happened: "The attendance server is starting after a period of sleep.",
    why: "The free server sleeps when idle. The first request has to start it again.",
    fix: "Wait a few seconds and try again. The next request should be much faster.",
    icon: "waking",
    canRetry: true,
  },
  PORTAL_UNAVAILABLE: {
    title: "Contineo could not be read",
    happened: "The attendance server could not get your records from the portal.",
    why: "The portal may be down or slow, or one of its pages may have changed.",
    fix: "Try again later. Until then, check the official Contineo portal.",
    icon: "server",
    canRetry: true,
  },
  RATE_LIMITED: {
    title: "Too many attempts",
    happened: "The attendance server paused sign-ins for these details.",
    why: "Several attempts were made in a short time.",
    fix: "Wait 15 minutes, check your details, then sign in again.",
    icon: "timeout",
    canRetry: false,
  },
  NETWORK_ERROR: {
    title: "No network connection",
    happened: "This device could not reach the attendance server.",
    why: "Your internet connection may be offline, unstable, or blocking the request.",
    fix: "Check your connection and try again. If it repeats, switch between Wi-Fi and mobile data once.",
    icon: "network",
    canRetry: true,
  },
  REQUEST_TIMEOUT: {
    title: "Server took too long",
    happened: `The attendance request exceeded the allowed waiting time of ${Math.round(API_CONFIG.timeoutMs / 1000)} seconds.`,
    why: "The server sleeps when idle, or your connection is slow.",
    fix: "Retry after checking your connection.",
    icon: "timeout",
    canRetry: true,
  },
  HTTP_SERVER_ERROR: {
    title: "Server error",
    happened: "The attendance server returned an error status.",
    why: "A problem happened inside the attendance server while it handled the request.",
    fix: "Try again in a moment. If it keeps failing, contact the attendance administrator.",
    icon: "serverError",
    canRetry: true,
  },
  HTTP_CLIENT_ERROR: {
    title: "Request rejected",
    happened: "The attendance server refused this request.",
    why: "One field may be wrong, or the server does not allow this request with these details.",
    fix: "Verify your USN, date of birth, last four digits and ID type. If it repeats, contact the attendance administrator.",
    icon: "form",
    canRetry: false,
  },
  NON_JSON_RESPONSE: {
    title: "Unexpected server webpage",
    happened: "The attendance server returned a webpage instead of the expected data.",
    why: "The server or a gateway sent an error page or a sign-in page instead of JSON data.",
    fix: "Try again later or contact the attendance administrator.",
    icon: "nonJson",
    canRetry: true,
  },
  UNSUPPORTED_RESPONSE: {
    title: "Attendance format not recognised",
    happened: "The server returned JSON, but the application does not recognise its structure.",
    why: "The attendance server's reply format has changed.",
    fix: "The application needs an updated response mapper. Until then, use the official Contineo portal.",
    icon: "unmapped",
    canRetry: false,
  },
  EMPTY_ATTENDANCE: {
    title: "No attendance records found",
    happened: "The server replied, but it sent no attendance data.",
    why: "There may be no records yet for these details, or one detail may not match your record.",
    fix: "Check your USN, date of birth, last four digits and ID type, then try again. New students may see records only after classes begin.",
    icon: "empty",
    canRetry: true,
  },
  INVALID_ATTENDANCE_DATA: {
    title: "Attendance data is not usable",
    happened: "The server sent attendance data, but some values are not valid.",
    why: "A count is missing, negative, not a whole number, or attended is more than conducted.",
    fix: "Try again once. If it repeats, contact the attendance administrator.",
    icon: "invalidData",
    canRetry: false,
  },
  UNKNOWN_ERROR: {
    title: "Unexpected problem",
    happened: "Something failed before your attendance could be shown.",
    why: "A rare error happened in the app or the network.",
    fix: "Try again. If it repeats, go back and sign in once more.",
    icon: "unknown",
    canRetry: true,
  },
};

export function toAttendanceApiError(error: unknown): AttendanceApiError {
  if (error instanceof AttendanceApiError) return error;
  return new AttendanceApiError("UNKNOWN_ERROR", "Unexpected error.");
}

export function describeAttendanceError(error: unknown): ErrorPresentation {
  const apiError = toAttendanceApiError(error);
  const base = PRESENTATION[apiError.code] ?? PRESENTATION.UNKNOWN_ERROR;
  return apiError.serverMessage ? { ...base, detail: apiError.serverMessage } : { ...base };
}
