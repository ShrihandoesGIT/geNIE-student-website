/**
 * App-level data model. This is what the UI uses.
 * The raw backend reply is mapped into these types in lib/api/mapper.ts.
 */

export interface AttendanceCredentials {
  usn: string;
  /** Format: YYYY-MM-DD */
  dob: string;
  last4: string;
  id_type: string;
}

export type AttendanceTarget = 85 | 75;

/** "none" means no classes have been conducted yet. */
export type AttendanceStatus = "safe" | "below" | "none";

export interface SubjectAttendance {
  code?: string;
  name: string;
  attended: number;
  conducted: number;
  /** Classes still to be held this term, when the portal shows it. */
  remaining?: number;
}

export interface StudentInfo {
  /** Not sent by the live backend. */
  name?: string;
  usn: string;
  program?: string;
  semester?: string;
  academicYear?: string;
  section?: string;
}

/** A registered course whose attendance could not be read. It has no numbers. */
export interface UnavailableSubject {
  code?: string;
  name: string;
}

export interface AttendanceData {
  student: StudentInfo;
  /** Registered courses with attendance counts. Only these enter the totals. */
  subjects: SubjectAttendance[];
  unavailableSubjects?: UnavailableSubject[];
  /** "mock" = clearly labelled demo data. "live" = data mapped from the backend. */
  source: "live" | "mock";
  /** ISO timestamp of when the data was fetched. */
  fetchedAt: string;
}

export interface SubjectStats extends SubjectAttendance {
  code?: string;
  percentage: number;
  status: AttendanceStatus;
  safeBunks: number;
  classesNeeded: number;
  missed: number;
}

export interface AttendanceSummary {
  attended: number;
  conducted: number;
  percentage: number;
  status: AttendanceStatus;
  safeBunks: number;
  classesNeeded: number;
  subjectCount: number;
  safeSubjects: number;
  belowSubjects: number;
}
