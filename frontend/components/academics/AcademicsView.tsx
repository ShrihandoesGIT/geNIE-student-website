"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Logo } from "@/components/brand/Logo";
import { SectionNav } from "@/components/navigation/SectionNav";
import { ThemeToggle } from "@/components/navigation/ThemeToggle";
import { useToast } from "@/components/providers/ToastProvider";
import { SelectField } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import {
  computeCgpa,
  DEFAULT_SCALE,
  emptyState,
  GRADES,
  MAX_POINT,
  parseAmount,
  type CourseEntry,
  type Grade,
  type SemesterRecord,
} from "@/lib/academics";
import { CgpaCalculator } from "./CgpaCalculator";
import { SgpaCalculator } from "./SgpaCalculator";
import { ConfirmButton, formatGpa, newId, Panel, ResetButton } from "./shared";
import { useAcademicRecords } from "./useAcademicRecords";

const POINT_OPTIONS = Array.from({ length: MAX_POINT * 2 + 1 }, (_, index) => ({
  value: String(index / 2),
  label: String(index / 2),
}));

export function AcademicsView() {
  const { toast } = useToast();
  const { records, saveFailed, signedInUsn, change, reset, copySignedOut, forgetAccount } =
    useAcademicRecords();
  const [semester, setSemester] = useState(1);
  const state = records?.state ?? emptyState();

  /** Subjects in the calculator that no saved semester holds. */
  const filled = (courses: CourseEntry[]) =>
    JSON.stringify(
      courses.filter((c) => [c.name, c.code, c.credits, c.grade, c.points].some((f) => f.trim())),
    );
  const hasUnsavedSubjects =
    filled(state.courses) !== "[]" &&
    !state.semesters.some((item) => item.courses && filled(item.courses) === filled(state.courses));

  function saveSemester(
    number: number,
    sgpa: number,
    credits: number,
    passedSgpa: number | null,
    passedCredits: number,
  ) {
    change((current) => {
      const existing = current.semesters.find((item) => item.semester === number);
      const record: SemesterRecord = {
        id: existing?.id ?? newId(),
        semester: number,
        sgpa: formatGpa(sgpa),
        credits: String(credits),
        cgpaGpa: passedSgpa ?? 0,
        cgpaCredits: passedCredits,
        courses: JSON.parse(filled(current.courses)) as CourseEntry[],
      };
      return {
        ...current,
        semesters: [...current.semesters.filter((item) => item.semester !== number), record].sort(
          (a, b) => a.semester - b.semester,
        ),
      };
    });
    toast({ tone: "success", title: `Semester ${number} saved`, description: "Your CGPA is updated." });
  }

  function editSubjects(record: SemesterRecord) {
    setSemester(record.semester);
    change((current) => ({ ...current, courses: record.courses ?? [] }));
    toast({
      tone: "info",
      title: `Editing Semester ${record.semester}`,
      description: "Change the subjects in the SGPA calculator, then update the semester.",
    });
  }

  const cgpa = computeCgpa(state.semesters);
  const performance = state.semesters
    .filter((item) => !cgpa.errors[item.id])
    .map((item) => ({ ...item, value: parseAmount(item.sgpa) as number }))
    .sort((a, b) => a.semester - b.semester);
  const best = performance.reduce<(typeof performance)[number] | null>(
    (top, item) => (top === null || item.value > top.value ? item : top),
    null,
  );
  const latest = performance[performance.length - 1];
  const scaleEdited = GRADES.some((grade) => state.scale[grade] !== DEFAULT_SCALE[grade]);

  const stats = [
    { label: "Overall CGPA", value: cgpa.cgpa === null ? "—" : formatGpa(cgpa.cgpa) },
    { label: "Total credits", value: cgpa.credits > 0 ? String(cgpa.credits) : "—" },
    { label: "Latest SGPA", value: latest ? formatGpa(latest.value) : "—" },
    { label: "Best semester", value: best ? `Sem ${best.semester}` : "—" },
  ];

  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <header data-island-space className="sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
          <Logo compact />
          <ThemeToggle />
        </div>
        <SectionNav />
      </header>

      <motion.main
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 pb-16 pt-6 sm:px-6 sm:pt-8 lg:px-8"
      >
        <section
          aria-label="Academic performance summary"
          className="relative isolate overflow-hidden rounded-3xl bg-deep p-5 text-on-deep shadow-lift sm:p-7"
        >
          <div aria-hidden className="absolute inset-0 -z-10 bg-blueprint opacity-70" />
          <h1 className="text-[1.75rem] font-bold leading-tight tracking-[-0.03em] sm:text-[2.1rem]">
            Academic Performance
          </h1>
          <p className="mt-1 text-sm text-on-deep-soft">
            Calculated from what you enter. Your official results are on your NIE grade card.
          </p>
          <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-on-deep-soft">
                  {stat.label}
                </dt>
                <dd className="mt-1 text-2xl font-bold leading-none tabular-nums">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {records === null ? (
          <p role="status" className="text-[13px] text-ink-soft">
            Loading your records…
          </p>
        ) : (
          <>
            {records.account ? (
              <div className="flex flex-wrap items-center gap-3 text-[13px] text-ink-soft">
                <p>
                  {signedInUsn
                    ? `Records for USN ${signedInUsn}.`
                    : "Records for the last signed-in account."}
                </p>
                {signedInUsn ? null : (
                  <Button variant="secondary" size="sm" onClick={forgetAccount}>
                    Not you? Hide these
                  </Button>
                )}
                {records.canCopy ? (
                  <Button variant="secondary" size="sm" onClick={copySignedOut}>
                    Copy entries made while signed out
                  </Button>
                ) : null}
              </div>
            ) : null}
            {saveFailed ? (
              <p role="alert" className="text-[13px] font-semibold text-danger">
                Your latest changes were not saved. Browser storage is full or blocked.
              </p>
            ) : null}
            {records.status === "damaged" ? (
              <p role="alert" className="text-[13px] font-semibold text-danger">
                Some saved entries could not be read. A copy is kept before your next change.
              </p>
            ) : null}
            {records.status === "newer" ? (
              <p role="alert" className="text-[13px] font-semibold text-danger">
                These records were saved by a newer version of the app and are read only here.
                Reload the page to update.
              </p>
            ) : null}

            <SgpaCalculator
              courses={state.courses}
              scale={state.scale}
              onChange={(courses) => change((current) => ({ ...current, courses }))}
              semester={semester}
              onSemesterChange={setSemester}
              savedSemesters={state.semesters.map((item) => item.semester)}
              onSave={saveSemester}
            />

            <CgpaCalculator
              semesters={state.semesters}
              onChange={(semesters) => change((current) => ({ ...current, semesters }))}
              onEditSubjects={editSubjects}
              hasUnsavedSubjects={hasUnsavedSubjects}
            />
          </>
        )}

        <Panel title="Semester-wise performance">
          {performance.length === 0 ? (
            <p className="text-[13px] text-ink-soft">
              No completed semesters yet. They appear here once added to the CGPA calculator.
            </p>
          ) : (
            <ul className="space-y-3">
              {performance.map((item) => (
                <li key={item.id}>
                  <div className="flex justify-between gap-3 text-[13px]">
                    <span className="font-semibold text-ink-strong">Semester {item.semester}</span>
                    <span className="tabular-nums text-ink-soft">
                      SGPA {formatGpa(item.value)} · {item.credits} credits
                    </span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-bg-soft" aria-hidden>
                    <motion.div
                      className="h-full rounded-full bg-deep dark:bg-ice"
                      initial={{ width: 0 }}
                      animate={{ width: `${(item.value / MAX_POINT) * 100}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Grading scale and formulas"
          description={
            scaleEdited
              ? "Edited by you. These are not NIE's published grade points."
              : "From NIE's B.E. Academic Regulations 2022-23. Check the regulations for your batch."
          }
          actions={
            scaleEdited ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => change((current) => ({ ...current, scale: { ...DEFAULT_SCALE } }))}
              >
                Restore NIE 2022-23 points
              </Button>
            ) : null
          }
        >
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
            {GRADES.map((grade: Grade) => (
              <SelectField
                key={grade}
                id={`scale-${grade}`}
                label={grade}
                options={POINT_OPTIONS}
                value={String(state.scale[grade])}
                onChange={(event) => {
                  const point = Number(event.target.value);
                  change((current) => ({ ...current, scale: { ...current.scale, [grade]: point } }));
                }}
              />
            ))}
          </div>
          <div className="mt-4 space-y-2 text-[13px] leading-relaxed text-ink-soft">
            <p>
              <span className="font-semibold text-ink-strong">SGPA</span> = Σ(credits × grade point) ÷
              Σ(credits), for one semester. Failed (F) courses are included.
            </p>
            <p>
              <span className="font-semibold text-ink-strong">CGPA</span> = Σ(SGPA × semester credits) ÷
              Σ(semester credits). NIE leaves failed courses out of CGPA, so use passed credits.
            </p>
            <p>
              Results are rounded to two decimal places. Non-credit, audit and withdrawn courses carry no
              credits here: leave them out or enter 0. Entries are saved in this browser only.
            </p>
          </div>
        </Panel>

        {records ? (
          <div className="flex flex-wrap justify-end">
            <ResetButton
              label="Reset all academic records"
              onReset={() => {
                reset();
                setSemester(1);
              }}
            />
          </div>
        ) : null}
      </motion.main>
    </div>
  );
}
