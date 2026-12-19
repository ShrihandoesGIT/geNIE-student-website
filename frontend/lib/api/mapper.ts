import type { AttendanceData, SubjectAttendance, UnavailableSubject } from "@/lib/types";
import { logResponseShape } from "./diagnostics";
import { AttendanceApiError } from "./errors";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function unsupported(): never {
  throw new AttendanceApiError(
    "UNSUPPORTED_RESPONSE",
    "The server reply format is not recognised.",
    { retryable: false },
  );
}

/**
 * Maps the raw JSON from POST /attendance into the app's AttendanceData model.
 *
 * Backend reply: { usn, semester?, branch?, academic_year?, subjects: [{ course_code,
 * course_name, attendance_available, present, conducted, ... }] }.
 * The backend sends no student name, so none is set. Its percentages and target
 * figures are ignored: the app calculates them in lib/attendance.ts.
 * Counts are passed through untouched and checked by validateAttendanceData.
 */
export function mapAttendanceResponse(raw: unknown): AttendanceData {
  // Dev-only: with NEXT_PUBLIC_ATTENDANCE_DIAGNOSTICS=1 this prints a redacted
  // shape (keys, types, array lengths) to the console. Off in production builds.
  logResponseShape(raw);

  if (!isRecord(raw) || typeof raw.usn !== "string" || !Array.isArray(raw.subjects)) {
    unsupported();
  }

  const subjects: SubjectAttendance[] = [];
  const unavailableSubjects: UnavailableSubject[] = [];
  for (const item of raw.subjects as unknown[]) {
    if (!isRecord(item)) unsupported();
    const code = text(item.course_code);
    const course = { ...(code ? { code } : {}), name: item.course_name as string };
    if (item.attendance_available === false) {
      unavailableSubjects.push(course);
    } else {
      subjects.push({
        ...course,
        attended: item.present as number,
        conducted: item.conducted as number,
        ...(item.still_to_go === null || item.still_to_go === undefined
          ? {}
          : { remaining: item.still_to_go as number }),
      });
    }
  }

  const semester = text(raw.semester);
  const branch = text(raw.branch);
  const academicYear = text(raw.academic_year);

  return {
    student: {
      usn: raw.usn,
      ...(semester ? { semester: `Semester ${semester}` } : {}),
      ...(branch ? { program: branch } : {}),
      ...(academicYear ? { academicYear } : {}),
    },
    subjects,
    unavailableSubjects,
    source: "live",
    fetchedAt: new Date().toISOString(),
  };
}
