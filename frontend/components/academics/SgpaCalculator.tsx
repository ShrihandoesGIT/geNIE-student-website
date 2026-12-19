"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Calculator, Plus, Trash2 } from "lucide-react";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Button } from "@/components/ui/Button";
import { SelectField, TextField } from "@/components/ui/Field";
import {
  computeSgpa,
  GRADES,
  MANUAL,
  SEMESTER_NUMBERS,
  type CourseEntry,
  type GradingScale,
} from "@/lib/academics";
import { ConfirmButton, formatGpa, newId, Panel, ResetButton, Result } from "./shared";

interface SgpaCalculatorProps {
  courses: CourseEntry[];
  scale: GradingScale;
  onChange: (courses: CourseEntry[]) => void;
  /** Semester the subjects will be saved as, and the semesters already saved. */
  semester: number;
  onSemesterChange: (semester: number) => void;
  savedSemesters: number[];
  onSave: (semester: number, sgpa: number, credits: number, passedSgpa: number | null, passedCredits: number) => void;
}

export function SgpaCalculator({
  courses,
  scale,
  onChange,
  semester,
  onSemesterChange,
  savedSemesters,
  onSave,
}: SgpaCalculatorProps) {
  const result = computeSgpa(courses, scale);
  const unfinished = Object.keys(result.errors).length;
  const failedCredits = result.credits - result.passedCredits;
  const replaces = savedSemesters.includes(semester);
  const save = () =>
    onSave(semester, result.sgpa as number, result.credits, result.passedSgpa, result.passedCredits);

  const gradeOptions = [
    { value: "", label: "Choose grade" },
    ...GRADES.map((grade) => ({ value: grade, label: `${grade} (${scale[grade]})` })),
    { value: MANUAL, label: "Enter grade point" },
  ];

  function addCourse() {
    onChange([...courses, { id: newId(), name: "", code: "", credits: "", grade: "", points: "" }]);
  }

  function update(id: string, patch: Partial<CourseEntry>) {
    onChange(courses.map((course) => (course.id === id ? { ...course, ...patch } : course)));
  }

  return (
    <Panel
      title="SGPA Calculator"
      description="Enter this semester's courses, their credits and your grades."
      actions={courses.length > 0 ? <ResetButton label="Reset courses" onReset={() => onChange([])} /> : null}
    >
      {courses.length === 0 ? (
        <EmptyState
          compact
          icon={Calculator}
          title="No courses added"
          description="Add each course from your grade card to calculate your SGPA."
          action={
            <Button onClick={addCourse} magnetic>
              <Plus className="size-4" aria-hidden />
              Add course
            </Button>
          }
        />
      ) : (
        <>
          <ul className="space-y-3">
            <AnimatePresence initial={false}>
              {courses.map((course, index) => {
                const errors = result.errors[course.id] ?? {};
                const label = course.name.trim() || `course ${index + 1}`;
                return (
                  <motion.li
                    key={course.id}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className="grid gap-3 rounded-xl border border-line bg-bg-soft/60 p-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1.4fr_auto]">
                      <TextField
                        id={`name-${course.id}`}
                        label="Subject name"
                        value={course.name}
                        maxLength={120}
                        onChange={(event) => update(course.id, { name: event.target.value })}
                      />
                      <TextField
                        id={`code-${course.id}`}
                        label="Course code"
                        value={course.code}
                        maxLength={20}
                        onChange={(event) => update(course.id, { code: event.target.value })}
                      />
                      <TextField
                        id={`credits-${course.id}`}
                        label="Credits"
                        inputMode="decimal"
                        value={course.credits}
                        error={errors.credits}
                        onChange={(event) => update(course.id, { credits: event.target.value })}
                      />
                      <div className="space-y-2">
                        <SelectField
                          id={`grade-${course.id}`}
                          label="Grade"
                          options={gradeOptions}
                          value={course.grade}
                          error={errors.grade}
                          onChange={(event) => update(course.id, { grade: event.target.value })}
                        />
                        {course.grade === MANUAL ? (
                          <TextField
                            id={`points-${course.id}`}
                            label="Grade point"
                            inputMode="decimal"
                            value={course.points}
                            error={errors.points}
                            onChange={(event) => update(course.id, { points: event.target.value })}
                          />
                        ) : null}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="self-start lg:mt-7"
                        aria-label={`Remove ${label}`}
                        onClick={() => onChange(courses.filter((item) => item.id !== course.id))}
                      >
                        <Trash2 className="size-4" aria-hidden />
                        <span className="lg:sr-only">Remove</span>
                      </Button>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>

          <Button variant="secondary" size="sm" className="mt-3" onClick={addCourse}>
            <Plus className="size-4" aria-hidden />
            Add course
          </Button>

          <div className="mt-4">
            <Result
              label="Calculated SGPA"
              value={result.sgpa}
              note={
                unfinished > 0
                  ? `Finish ${unfinished} ${unfinished === 1 ? "course" : "courses"} to see your SGPA.`
                  : result.sgpa === null
                    ? "Enter at least one course with credits above 0."
                    : `${result.credits} credits${
                        failedCredits > 0
                          ? `. For CGPA, NIE leaves failed courses out: ${
                              result.passedSgpa === null ? "no passed credits" : `${formatGpa(result.passedSgpa)} over ${result.passedCredits} credits`
                            }.`
                          : "."
                      }`
              }
            />
          </div>

          {result.sgpa !== null ? (
            <div className="mt-3 flex flex-wrap items-end gap-3">
              <div className="w-44">
                <SelectField
                  id="save-semester"
                  label="Save as"
                  options={SEMESTER_NUMBERS.map((n) => ({ value: String(n), label: `Semester ${n}` }))}
                  value={String(semester)}
                  onChange={(event) => onSemesterChange(Number(event.target.value))}
                />
              </div>
              {replaces ? (
                <ConfirmButton
                  key={semester}
                  variant="primary"
                  label={`Update Semester ${semester}`}
                  confirmLabel={`Replace Semester ${semester}`}
                  onConfirm={save}
                />
              ) : (
                <Button onClick={save}>Add to CGPA</Button>
              )}
            </div>
          ) : null}
        </>
      )}
    </Panel>
  );
}
