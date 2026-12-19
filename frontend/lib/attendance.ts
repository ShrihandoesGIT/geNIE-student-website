import type {
  AttendanceStatus,
  AttendanceSummary,
  AttendanceTarget,
  SubjectAttendance,
  SubjectStats,
} from "./types";

/**
 * True when the student is at or above the target.
 * Uses integer math so exact cases like 27/36 at a 75% target count as safe.
 */
export function isAtTarget(
  attended: number,
  conducted: number,
  target: AttendanceTarget,
): boolean {
  if (conducted <= 0) return true;
  return attended * 100 >= target * conducted;
}

export function attendanceStatus(
  attended: number,
  conducted: number,
  target: AttendanceTarget,
): AttendanceStatus {
  if (conducted <= 0) return "none";
  return isAtTarget(attended, conducted, target) ? "safe" : "below";
}

/** Percentage rounded to one decimal place. With no classes held yet, returns 0. */
export function attendancePercent(attended: number, conducted: number): number {
  if (conducted <= 0) return 0;
  return Math.round((attended / conducted) * 1000) / 10;
}

/**
 * Maximum whole classes the student can skip and stay at or above target.
 * attended / (conducted + b) >= target / 100  =>  b <= (attended * 100 - target * conducted) / target
 * Integer math avoids floating-point drift. Never negative.
 */
export function safeBunks(
  attended: number,
  conducted: number,
  target: AttendanceTarget,
): number {
  if (conducted <= 0) return 0;
  return Math.max(0, Math.floor((attended * 100 - target * conducted) / target));
}

/**
 * Minimum whole classes, attended without a break, to reach the target.
 * (attended + n) / (conducted + n) >= target / 100  =>  n >= (target * conducted - attended * 100) / (100 - target)
 */
export function classesNeeded(
  attended: number,
  conducted: number,
  target: AttendanceTarget,
): number {
  if (conducted <= 0 || isAtTarget(attended, conducted, target)) return 0;
  return Math.max(0, Math.ceil((target * conducted - attended * 100) / (100 - target)));
}

export interface TermOutlook {
  /** Classes to attend, out of those remaining, to finish the term on target. */
  mustAttend: number;
  reachable: boolean;
  /** Percentage at the end of term if every remaining class is attended. */
  bestPercent: number;
}

/** Null when the number of remaining classes is unknown or the term has no classes. */
export function termOutlook(
  attended: number,
  conducted: number,
  remaining: number | undefined,
  target: AttendanceTarget,
): TermOutlook | null {
  if (remaining === undefined || conducted + remaining <= 0) return null;
  const total = conducted + remaining;
  const mustAttend = Math.max(0, Math.ceil((target * total) / 100) - attended);
  return {
    mustAttend,
    reachable: mustAttend <= remaining,
    bestPercent: attendancePercent(attended + remaining, total),
  };
}

export function buildSubjectStats(
  subject: SubjectAttendance,
  target: AttendanceTarget,
): SubjectStats {
  return {
    ...subject,
    percentage: attendancePercent(subject.attended, subject.conducted),
    status: attendanceStatus(subject.attended, subject.conducted, target),
    safeBunks: safeBunks(subject.attended, subject.conducted, target),
    classesNeeded: classesNeeded(subject.attended, subject.conducted, target),
    missed: Math.max(0, subject.conducted - subject.attended),
  };
}

export function buildSummary(
  subjects: SubjectAttendance[],
  target: AttendanceTarget,
): AttendanceSummary {
  const attended = subjects.reduce((sum, subject) => sum + subject.attended, 0);
  const conducted = subjects.reduce((sum, subject) => sum + subject.conducted, 0);
  const safeSubjects = subjects.filter(
    (subject) => attendanceStatus(subject.attended, subject.conducted, target) === "safe",
  ).length;
  const countedSubjects = subjects.filter((subject) => subject.conducted > 0).length;

  return {
    attended,
    conducted,
    percentage: attendancePercent(attended, conducted),
    status: attendanceStatus(attended, conducted, target),
    safeBunks: safeBunks(attended, conducted, target),
    classesNeeded: classesNeeded(attended, conducted, target),
    subjectCount: subjects.length,
    safeSubjects,
    belowSubjects: countedSubjects - safeSubjects,
  };
}
