import type { AttendanceData } from "@/lib/types";
import { AttendanceApiError } from "./errors";

function invalid(message: string): never {
  throw new AttendanceApiError("INVALID_ATTENDANCE_DATA", message, { retryable: false });
}

/**
 * Checks mapped attendance data before it reaches the UI.
 * Zero conducted classes are valid. Negative or non-integer counts,
 * and attended > conducted, are not.
 */
export function validateAttendanceData(data: AttendanceData): AttendanceData {
  if (!data || typeof data !== "object") invalid("Attendance data is missing.");

  const student = data.student;
  if (!student) invalid("Student details are missing.");
  if (student.name !== undefined && (typeof student.name !== "string" || !student.name.trim())) {
    invalid("Student name is not valid.");
  }
  if (typeof student.usn !== "string" || !student.usn.trim()) {
    invalid("Student USN is missing.");
  }
  if (!Array.isArray(data.subjects)) {
    invalid("Subject list is missing.");
  }

  data.subjects.forEach((subject, index) => {
    if (!subject || typeof subject.name !== "string" || !subject.name.trim()) {
      invalid(`Subject ${index + 1} has no name.`);
    }
    if (!Number.isInteger(subject.attended) || !Number.isInteger(subject.conducted)) {
      invalid(`Subject ${index + 1} has a count that is not a whole number.`);
    }
    if (subject.attended < 0 || subject.conducted < 0) {
      invalid(`Subject ${index + 1} has a negative count.`);
    }
    if (
      subject.remaining !== undefined &&
      (!Number.isInteger(subject.remaining) || subject.remaining < 0)
    ) {
      invalid(`Subject ${index + 1} has a remaining count that is not valid.`);
    }
    if (subject.attended > subject.conducted) {
      invalid(`Subject ${index + 1} has attended more classes than were conducted.`);
    }
  });

  data.unavailableSubjects?.forEach((subject, index) => {
    if (typeof subject.name !== "string" || !subject.name.trim()) {
      invalid(`Unread subject ${index + 1} has no name.`);
    }
  });

  return data;
}
