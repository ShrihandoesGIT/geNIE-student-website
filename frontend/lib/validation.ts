import { ID_TYPE_OPTIONS } from "./api/config";
import type { AttendanceCredentials } from "./types";

export interface LoginFormValues {
  usn: string;
  dob: string;
  last4: string;
  idType: string;
}

export type LoginFormErrors = Partial<Record<keyof LoginFormValues, string>>;

const USN_PATTERN = /^[A-Z0-9]{10}$/;
const LAST4_PATTERN = /^\d{4}$/;
const DOB_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** Uppercase, letters and numbers only, max 10 characters. */
export function normalizeUsn(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
}

/** Digits only, max 4 characters. */
export function normalizeLast4(value: string): string {
  return value.replace(/\D/g, "").slice(0, 4);
}

function parseDob(value: string): Date | null {
  if (!DOB_PATTERN.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

export function validateLoginForm(values: LoginFormValues): LoginFormErrors {
  const errors: LoginFormErrors = {};

  const usn = values.usn.trim().toUpperCase();
  if (!usn) {
    errors.usn = "Enter your USN.";
  } else if (!USN_PATTERN.test(usn)) {
    errors.usn = "USN must be 10 letters or numbers, like 2026CS0417.";
  }

  if (!values.dob) {
    errors.dob = "Enter your date of birth.";
  } else {
    const dob = parseDob(values.dob);
    if (!dob) {
      errors.dob = "Enter a valid date of birth.";
    } else if (dob.getTime() > Date.now()) {
      errors.dob = "Date of birth cannot be in the future.";
    } else if (dob.getFullYear() < 1950) {
      errors.dob = "Enter a valid date of birth.";
    }
  }

  if (!values.last4.trim()) {
    errors.last4 = "Enter the last four digits.";
  } else if (!LAST4_PATTERN.test(values.last4.trim())) {
    errors.last4 = "Enter exactly four digits (0-9).";
  }

  if (!ID_TYPE_OPTIONS.some((option) => option.value === values.idType)) {
    errors.idType = "Choose an ID type.";
  }

  return errors;
}

/** Builds the exact request body for POST /attendance. */
export function toCredentials(values: LoginFormValues): AttendanceCredentials {
  return {
    usn: values.usn.trim().toUpperCase(),
    dob: values.dob,
    last4: values.last4.trim(),
    id_type: values.idType,
  };
}

/**
 * Last line of defence before a request leaves the browser.
 * Returns a short explanation of the first invalid field, or null when valid.
 */
export function validateCredentials(credentials: AttendanceCredentials): string | null {
  if (!USN_PATTERN.test(credentials.usn)) {
    return "USN must be 10 letters or numbers.";
  }
  if (!parseDob(credentials.dob)) {
    return "Date of birth must be a valid date in YYYY-MM-DD format.";
  }
  if (!LAST4_PATTERN.test(credentials.last4)) {
    return "Last four digits must be exactly four digits.";
  }
  if (!ID_TYPE_OPTIONS.some((option) => option.value === credentials.id_type)) {
    return "ID type is not one of the supported options.";
  }
  return null;
}
