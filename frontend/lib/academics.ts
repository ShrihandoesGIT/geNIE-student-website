/**
 * SGPA and CGPA calculations. Independent of attendance: nothing here reads attendance data.
 *
 * Grade points and formulas follow section 11.3 to 11.5 of NIE's B.E. Academic
 * Regulations 2022-23. Other admission batches may differ, so points are editable.
 */

export const GRADES = ["O", "A+", "A", "B+", "B", "C", "P", "F", "DX"] as const;
export type Grade = (typeof GRADES)[number];
export type GradingScale = Record<Grade, number>;

export const DEFAULT_SCALE: GradingScale = {
  O: 10,
  "A+": 9,
  A: 8,
  "B+": 7,
  B: 6,
  C: 5,
  P: 4,
  F: 0,
  DX: 0,
};

/** Grade choice meaning "I will type the grade point myself". */
export const MANUAL = "manual";
export const MAX_POINT = 10;
export const MAX_COURSE_CREDITS = 30;
export const MAX_SEMESTER_CREDITS = 60;
export const SEMESTER_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export interface CourseEntry {
  id: string;
  name: string;
  code: string;
  credits: string;
  /** A grade letter, MANUAL, or "" when not chosen. */
  grade: string;
  points: string;
}

export interface SemesterRecord {
  id: string;
  semester: number;
  sgpa: string;
  credits: string;
  /** Set when saved from the SGPA calculator: the figures without failed courses. */
  cgpaGpa?: number;
  cgpaCredits?: number;
  /** The subjects behind this semester, when it was saved from the SGPA calculator. */
  courses?: CourseEntry[];
}

export interface SgpaResult {
  /** Null until every started course is complete and credits total more than zero. */
  sgpa: number | null;
  credits: number;
  /** Same figures with failed courses left out, as NIE does for CGPA. */
  passedSgpa: number | null;
  passedCredits: number;
  errors: Record<string, { credits?: string; grade?: string; points?: string }>;
}

/** Two decimal places, halves rounded up. */
export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/** A plain non-negative decimal, or null. Rejects blanks, "1e3", "-1" and "abc". */
export function parseAmount(value: string): number | null {
  const text = value.trim();
  return /^(\d+(\.\d*)?|\.\d+)$/.test(text) ? Number(text) : null;
}

function isBlank(course: CourseEntry): boolean {
  return ![course.name, course.code, course.credits, course.grade, course.points].some((field) =>
    field.trim(),
  );
}

export function computeSgpa(courses: CourseEntry[], scale: GradingScale): SgpaResult {
  const errors: SgpaResult["errors"] = {};
  let credits = 0;
  let weighted = 0;
  let passedCredits = 0;
  let passedWeighted = 0;

  for (const course of courses) {
    if (isBlank(course)) continue;
    const problem: SgpaResult["errors"][string] = {};

    const courseCredits = parseAmount(course.credits);
    if (courseCredits === null || courseCredits > MAX_COURSE_CREDITS) {
      problem.credits = `Enter credits from 0 to ${MAX_COURSE_CREDITS}.`;
    }

    let point: number | null = null;
    if (course.grade === MANUAL) {
      point = parseAmount(course.points);
      if (point === null || point > MAX_POINT) {
        problem.points = `Enter a grade point from 0 to ${MAX_POINT}.`;
      }
    } else if ((GRADES as readonly string[]).includes(course.grade)) {
      point = scale[course.grade as Grade];
    } else {
      problem.grade = "Choose a grade.";
    }

    if (Object.keys(problem).length > 0 || courseCredits === null || point === null) {
      errors[course.id] = problem;
      continue;
    }

    credits += courseCredits;
    weighted += courseCredits * point;
    const failed =
      course.grade === "F" || course.grade === "DX" || (course.grade === MANUAL && point === 0);
    if (!failed) {
      passedCredits += courseCredits;
      passedWeighted += courseCredits * point;
    }
  }

  const complete = Object.keys(errors).length === 0;
  return {
    sgpa: complete && credits > 0 ? round2(weighted / credits) : null,
    credits: round2(credits),
    passedSgpa: complete && passedCredits > 0 ? round2(passedWeighted / passedCredits) : null,
    passedCredits: round2(passedCredits),
    errors,
  };
}

export interface CgpaResult {
  cgpa: number | null;
  credits: number;
  errors: Record<string, { semester?: string; sgpa?: string; credits?: string }>;
}

export function computeCgpa(records: SemesterRecord[]): CgpaResult {
  const errors: CgpaResult["errors"] = {};
  let credits = 0;
  let weighted = 0;

  for (const record of records) {
    const problem: CgpaResult["errors"][string] = {};
    const sgpa = parseAmount(record.sgpa);
    const semesterCredits = parseAmount(record.credits);

    if (records.filter((other) => other.semester === record.semester).length > 1) {
      problem.semester = `Semester ${record.semester} is listed more than once.`;
    }
    if (sgpa === null || sgpa > MAX_POINT) {
      problem.sgpa = `Enter an SGPA from 0 to ${MAX_POINT}.`;
    }
    if (
      semesterCredits === null ||
      semesterCredits <= 0 ||
      semesterCredits > MAX_SEMESTER_CREDITS
    ) {
      problem.credits = `Enter credits above 0, up to ${MAX_SEMESTER_CREDITS}.`;
    }

    if (Object.keys(problem).length > 0 || sgpa === null || semesterCredits === null) {
      errors[record.id] = problem;
      continue;
    }

    // A saved semester may carry figures that already leave failed courses out.
    const gpa = record.cgpaGpa ?? sgpa;
    const counted = record.cgpaCredits ?? semesterCredits;
    credits += counted;
    weighted += gpa * counted;
  }

  return {
    cgpa: Object.keys(errors).length === 0 && credits > 0 ? round2(weighted / credits) : null,
    credits: round2(credits),
    errors,
  };
}

export interface AcademicState {
  courses: CourseEntry[];
  semesters: SemesterRecord[];
  scale: GradingScale;
}

export function emptyState(): AcademicState {
  return { courses: [], semesters: [], scale: { ...DEFAULT_SCALE } };
}
