/**
 * DEMO DATA ONLY.
 *
 * This file is not connected to the real backend or Contineo.
 * It exists so the UI can be built and reviewed before live integration.
 * Every subject and number below is made up.
 * Do not import this file from any live API code path.
 */
import type { StudentInfo, SubjectAttendance } from "@/lib/types";

export const MOCK_STUDENT: StudentInfo = {
  name: "Demo Student",
  usn: "2026CS0417",
  program: "Computer Science and Engineering",
  semester: "5th Semester",
  section: "Section A",
};

export const MOCK_SUBJECTS: SubjectAttendance[] = [
  { code: "CS501", name: "Design and Analysis of Algorithms", attended: 31, conducted: 36 },
  { code: "CS502", name: "Computer Networks", attended: 29, conducted: 34 },
  { code: "CS503", name: "Database Management Systems", attended: 31, conducted: 38 },
  { code: "CS504", name: "Operating Systems", attended: 28, conducted: 32 },
  { code: "CS505", name: "Software Engineering", attended: 24, conducted: 30 },
  { code: "CS506", name: "Web Technologies Laboratory", attended: 11, conducted: 15 },
];
