"use client";

import { AnimatePresence, motion } from "framer-motion";
import { GraduationCap, Pencil, Plus, Trash2 } from "lucide-react";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Button } from "@/components/ui/Button";
import { SelectField, TextField } from "@/components/ui/Field";
import { computeCgpa, SEMESTER_NUMBERS, type SemesterRecord } from "@/lib/academics";
import { ConfirmButton, newId, Panel, ResetButton, Result } from "./shared";

interface CgpaCalculatorProps {
  semesters: SemesterRecord[];
  onChange: (semesters: SemesterRecord[]) => void;
  /** Loads a semester's saved subjects into the SGPA calculator. */
  onEditSubjects: (record: SemesterRecord) => void;
  /** True when the SGPA calculator holds subjects that are not saved anywhere. */
  hasUnsavedSubjects: boolean;
}

export function CgpaCalculator({
  semesters,
  onChange,
  onEditSubjects,
  hasUnsavedSubjects,
}: CgpaCalculatorProps) {
  const result = computeCgpa(semesters);
  const nextSemester = SEMESTER_NUMBERS.find((n) => !semesters.some((item) => item.semester === n));

  function addSemester() {
    if (nextSemester === undefined) return;
    onChange([...semesters, { id: newId(), semester: nextSemester, sgpa: "", credits: "" }]);
  }

  /** Editing by hand drops figures carried over from the SGPA calculator. */
  function update(id: string, patch: Partial<SemesterRecord>) {
    onChange(
      semesters.map((item) =>
        item.id !== id
          ? item
          : {
              ...item,
              ...patch,
              ...("sgpa" in patch || "credits" in patch
                ? { cgpaGpa: undefined, cgpaCredits: undefined }
                : {}),
            },
      ),
    );
  }

  return (
    <Panel
      title="CGPA Calculator"
      description="Add each semester's SGPA and total credits. Leave failed courses out of both."
      actions={semesters.length > 0 ? <ResetButton label="Reset semesters" onReset={() => onChange([])} /> : null}
    >
      {semesters.length === 0 ? (
        <EmptyState
          compact
          icon={GraduationCap}
          title="No semesters added"
          description="Add a semester here, or save one from the SGPA calculator."
          action={
            <Button onClick={addSemester} magnetic>
              <Plus className="size-4" aria-hidden />
              Add semester
            </Button>
          }
        />
      ) : (
        <>
          <ul className="space-y-3">
            <AnimatePresence initial={false}>
              {semesters.map((item) => {
                const errors = result.errors[item.id] ?? {};
                return (
                  <motion.li
                    key={item.id}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className="grid gap-3 rounded-xl border border-line bg-bg-soft/60 p-3 sm:grid-cols-[1.3fr_1fr_1fr_auto]">
                      <SelectField
                        id={`semester-${item.id}`}
                        label="Semester"
                        options={SEMESTER_NUMBERS.map((n) => ({ value: String(n), label: `Semester ${n}` }))}
                        value={String(item.semester)}
                        error={errors.semester}
                        onChange={(event) => update(item.id, { semester: Number(event.target.value) })}
                      />
                      <TextField
                        id={`sgpa-${item.id}`}
                        label="SGPA"
                        inputMode="decimal"
                        value={item.sgpa}
                        error={errors.sgpa}
                        onChange={(event) => update(item.id, { sgpa: event.target.value })}
                      />
                      <TextField
                        id={`total-${item.id}`}
                        label="Total credits"
                        inputMode="decimal"
                        value={item.credits}
                        error={errors.credits}
                        hint={
                          item.cgpaCredits !== undefined && String(item.cgpaCredits) !== item.credits
                            ? `CGPA counts ${item.cgpaCredits} passed credits.`
                            : undefined
                        }
                        onChange={(event) => update(item.id, { credits: event.target.value })}
                      />
                      <div className="self-start sm:mt-7">
                        {item.courses?.length ? (
                          <ConfirmButton
                            ariaLabel={`Remove semester ${item.semester}`}
                            label={<span className="sm:sr-only">Remove</span>}
                            icon={<Trash2 className="size-4" aria-hidden />}
                            confirmLabel="Delete semester and subjects"
                            onConfirm={() => onChange(semesters.filter((other) => other.id !== item.id))}
                          />
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Remove semester ${item.semester}`}
                            onClick={() => onChange(semesters.filter((other) => other.id !== item.id))}
                          >
                            <Trash2 className="size-4" aria-hidden />
                            <span className="sm:sr-only">Remove</span>
                          </Button>
                        )}
                      </div>
                      {item.courses?.length ? (
                        <div className="sm:col-span-4">
                          {hasUnsavedSubjects ? (
                            <ConfirmButton
                              variant="secondary"
                              label={`Edit ${item.courses.length} subjects`}
                              icon={<Pencil className="size-3.5" aria-hidden />}
                              confirmLabel="Discard unsaved subjects"
                              onConfirm={() => onEditSubjects(item)}
                            />
                          ) : (
                            <Button variant="secondary" size="sm" onClick={() => onEditSubjects(item)}>
                              <Pencil className="size-3.5" aria-hidden />
                              Edit {item.courses.length} {item.courses.length === 1 ? "subject" : "subjects"}
                            </Button>
                          )}
                        </div>
                      ) : null}
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>

          <Button
            variant="secondary"
            size="sm"
            className="mt-3"
            onClick={addSemester}
            disabled={nextSemester === undefined}
          >
            <Plus className="size-4" aria-hidden />
            Add semester
          </Button>

          <div className="mt-4">
            <Result
              label="Calculated CGPA"
              value={result.cgpa}
              note={
                result.cgpa === null
                  ? "Complete every semester to see your CGPA."
                  : `${result.credits} credits across ${semesters.length} ${semesters.length === 1 ? "semester" : "semesters"}.`
              }
            />
          </div>
        </>
      )}
    </Panel>
  );
}
