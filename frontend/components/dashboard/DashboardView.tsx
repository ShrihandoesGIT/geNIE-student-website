"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  CircleHelp,
  Inbox,
  Loader2,
  LogOut,
  RotateCw,
  Search,
  X,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { SectionNav } from "@/components/navigation/SectionNav";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ThemeToggle } from "@/components/navigation/ThemeToggle";
import { GuidedTour } from "@/components/onboarding/GuidedTour";
import {
  DASHBOARD_TOUR_KEY,
  DASHBOARD_TOUR_STEPS,
} from "@/components/onboarding/tourSteps";
import { useSession } from "@/components/providers/SessionProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { Button } from "@/components/ui/Button";
import { CheckDraw } from "@/components/ui/CheckDraw";
import { DecodeText } from "@/components/ui/DecodeText";
import { Odometer } from "@/components/ui/Odometer";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import { useTour } from "@/hooks/useTour";
import { API_CONFIG } from "@/lib/api/config";
import { describeAttendanceError, toAttendanceApiError } from "@/lib/api/errors";
import { buildSummary } from "@/lib/attendance";
import { loadAttendance } from "@/lib/attendanceClient";
import { formatInteger, formatPercent, formatTime } from "@/lib/format";
import type { AttendanceTarget } from "@/lib/types";
import { DemoBanner } from "./DemoBanner";
import { ErrorState, type DashboardError } from "./ErrorState";
import { LoadingState } from "./LoadingState";
import { fadeUpItem, staggerContainer } from "./motion";
import { OverallCard } from "./OverallCard";
import { SubjectCard, UnavailableSubjectCard } from "./SubjectCard";
import { TargetCard } from "./TargetCard";
import { TargetSwitch } from "./TargetSwitch";

/** Only the chosen target is saved. Credentials are never stored. */
const TARGET_STORAGE_KEY = "nie-attendance:target";

function readStoredTarget(): AttendanceTarget {
  if (typeof window === "undefined") return 85;
  try {
    return window.localStorage.getItem(TARGET_STORAGE_KEY) === "75" ? 75 : 85;
  } catch {
    return 85;
  }
}

export function DashboardView() {
  const router = useRouter();
  const { session, setAttendance, signOut } = useSession();
  const { toast } = useToast();
  const tour = useTour({
    steps: DASHBOARD_TOUR_STEPS,
    storageKey: DASHBOARD_TOUR_KEY,
    autoStart: Boolean(session),
  });

  const [target, setTarget] = useState<AttendanceTarget>(readStoredTarget);
  const [isLoading, setIsLoading] = useState(false);
  const [isWakingUp, setIsWakingUp] = useState(false);
  const [error, setError] = useState<DashboardError | null>(null);
  const [pulseToken, setPulseToken] = useState(0);
  const [justRefreshed, setJustRefreshed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const demoToastShown = useRef(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const source = session?.data.source;
  const subjects = session?.data.subjects;
  const unavailable = session?.data.unavailableSubjects;

  // The session lives in memory. A hard reload clears it, so send the user back to sign in.
  useEffect(() => {
    if (!session) router.replace("/login");
  }, [session, router]);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  // Tell first-time demo users, once, that these numbers are not real.
  useEffect(() => {
    if (source !== "mock" || demoToastShown.current) return;
    demoToastShown.current = true;
    toast({
      tone: "info",
      title: "Demo data is on",
      description:
        "These numbers are mock values. Set NEXT_PUBLIC_ATTENDANCE_MODE=live to fetch real attendance.",
    });
  }, [source, toast]);

  useEffect(() => {
    if (!justRefreshed) return;
    const timer = setTimeout(() => setJustRefreshed(false), 2200);
    return () => clearTimeout(timer);
  }, [justRefreshed]);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  const summary = useMemo(
    () => (subjects ? buildSummary(subjects, target) : null),
    [subjects, target],
  );

  const visibleSubjects = useMemo(() => {
    const list = subjects ?? [];
    const needle = query.trim().toLowerCase();
    if (!needle) return list;
    return list.filter(
      (subject) =>
        subject.name.toLowerCase().includes(needle) ||
        (subject.code ?? "").toLowerCase().includes(needle),
    );
  }, [subjects, query]);

  const visibleUnavailable = useMemo(() => {
    const list = unavailable ?? [];
    const needle = query.trim().toLowerCase();
    if (!needle) return list;
    return list.filter((subject) =>
      `${subject.code ?? ""} ${subject.name}`.toLowerCase().includes(needle),
    );
  }, [unavailable, query]);

  const refresh = useCallback(async () => {
    const credentials = session?.credentials;
    if (!credentials || abortRef.current) return;

    const controller = new AbortController();
    abortRef.current = controller;
    setIsLoading(true);
    setIsWakingUp(false);
    setError(null);

    const wakeTimer = setTimeout(() => setIsWakingUp(true), API_CONFIG.wakingUpAfterMs);

    try {
      const fresh = await loadAttendance(credentials, { signal: controller.signal });
      if (controller.signal.aborted) return;
      setAttendance(fresh);
      setPulseToken((token) => token + 1);
      setJustRefreshed(true);
      const unread = fresh.unavailableSubjects?.length ?? 0;
      toast(
        unread > 0
          ? {
              tone: "warning",
              title: "Refreshed with gaps",
              description: `Attendance for ${unread} ${unread === 1 ? "subject" : "subjects"} could not be read.`,
            }
          : {
              tone: "success",
              title: "Attendance refreshed",
              description: "Your numbers are up to date.",
            },
      );
    } catch (caught) {
      if (controller.signal.aborted) return;
      const apiError = toAttendanceApiError(caught);
      const presentation = describeAttendanceError(apiError);
      setError({ ...presentation, code: apiError.code });
      toast({
        tone: "error",
        title: "Refresh failed",
        description: `${presentation.title}. See the details on screen.`,
      });
    } finally {
      clearTimeout(wakeTimer);
      if (abortRef.current === controller) abortRef.current = null;
      setIsLoading(false);
      setIsWakingUp(false);
    }
  }, [session?.credentials, setAttendance, toast]);

  function handleTargetChange(next: AttendanceTarget) {
    if (next === target) return;
    setTarget(next);
    try {
      window.localStorage.setItem(TARGET_STORAGE_KEY, String(next));
    } catch {
      // Saving the target is optional.
    }
  }

  function handleSignOut() {
    abortRef.current?.abort();
    abortRef.current = null;
    signOut();
    router.replace("/login");
  }

  function closeSearch() {
    setSearchOpen(false);
    setQuery("");
  }

  if (!session || !summary) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4">
        <Logo />
        <Loader2 className="size-5 animate-spin text-muted" aria-label="Redirecting to sign in" />
      </div>
    );
  }

  const data = session.data;
  const firstName = data.student.name?.trim().split(/\s+/)[0];
  const { academicYear } = data.student;
  const subtitle = [
    data.student.semester,
    data.student.program,
    data.student.section,
    academicYear ? `Academic year ${academicYear}` : undefined,
  ]
    .filter(Boolean)
    .join(" · ");
  const hasSubjects = data.subjects.length > 0;
  const unreadCount = data.unavailableSubjects?.length ?? 0;
  const courseCount = data.subjects.length + unreadCount;
  const visibleCount = visibleSubjects.length + visibleUnavailable.length;
  const canSearch = courseCount > 1;
  const needle = query.trim();
  const searching = needle.length > 0;

  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <ScrollProgress />

      <header data-island-space className="sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
          <Logo compact />

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={tour.open}
              aria-label="Take a tour"
              title="Take a tour"
              className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border border-line bg-surface text-ink-soft outline-none transition hover:border-line-strong hover:bg-surface-2 hover:text-ink focus-visible:ring-4 focus-visible:ring-accent/25"
            >
              <CircleHelp className="size-[18px]" aria-hidden />
            </button>

            <ThemeToggle />

            <button
              type="button"
              onClick={refresh}
              disabled={isLoading}
              aria-label="Refresh attendance"
              title="Refresh attendance"
              data-tour="refresh"
              className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border border-line bg-surface text-ink-soft outline-none transition hover:border-line-strong hover:bg-surface-2 hover:text-ink focus-visible:ring-4 focus-visible:ring-accent/25 disabled:cursor-default disabled:opacity-55"
            >
              <RotateCw className={`size-[17px] ${isLoading ? "animate-spin" : ""}`} aria-hidden />
            </button>

            <span className="mx-0.5 hidden h-5 w-px bg-line-strong sm:block" aria-hidden />

            <Button variant="danger" size="sm" onClick={handleSignOut}>
              <LogOut className="size-3.5" aria-hidden />
              Log out
            </Button>
          </div>
        </div>
        <SectionNav />
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <>
          {error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
            >
              <ErrorState error={error} onRetry={refresh} onSignOut={handleSignOut} />
            </motion.div>
          ) : isLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
            >
              <LoadingState wakingUp={isWakingUp} />
            </motion.div>
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="space-y-7"
            >
              {data.source === "mock" ? (
                <div className="relative">
                  <DemoBanner />
                </div>
              ) : null}

              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="show"
                className="space-y-5"
              >
                {/* Deep blue header panel: identity, overall standing, target */}
                <motion.section
                  variants={fadeUpItem}
                  data-tour="hero"
                  aria-label="Attendance summary"
                  className="relative isolate overflow-hidden rounded-3xl bg-deep p-5 text-on-deep shadow-lift sm:p-7"
                >
                  <div aria-hidden className="absolute inset-0 -z-10 bg-blueprint opacity-70" />
                  <div
                    aria-hidden
                    className="absolute -right-24 -top-24 -z-10 size-72 rounded-full border border-white/10"
                  />
                  <div
                    aria-hidden
                    className="absolute -right-8 -top-8 -z-10 size-40 rounded-full border border-accent/35"
                  />

                  <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-on-deep-soft">
                        Attendance overview
                      </p>
                      <DecodeText
                        as="h1"
                        text={firstName ? `Welcome back, ${firstName}.` : "Welcome back."}
                        className="mt-2 block text-[1.75rem] font-bold leading-tight tracking-[-0.03em] text-on-deep sm:text-[2.1rem]"
                      />
                      <div className="mt-3 flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 font-mono text-[11px] font-medium tracking-wide text-on-deep">
                          USN {data.student.usn}
                        </span>
                        {subtitle ? (
                          <p className="text-sm text-on-deep-soft">{subtitle}</p>
                        ) : null}
                      </div>
                    </div>

                    <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4 lg:min-w-[420px] lg:text-right">
                      <div>
                        <dt className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-on-deep-soft">
                          Overall
                        </dt>
                        <dd className="mt-1 text-2xl font-bold leading-none text-on-deep">
                          {summary.status === "none" ? (
                            "—"
                          ) : (
                            <Odometer value={summary.percentage} format={formatPercent} />
                          )}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-on-deep-soft">
                          Attended
                        </dt>
                        <dd className="mt-1 text-2xl font-bold leading-none text-on-deep">
                          {hasSubjects ? (
                            <Odometer value={summary.attended} format={formatInteger} />
                          ) : (
                            "—"
                          )}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-on-deep-soft">
                          Conducted
                        </dt>
                        <dd className="mt-1 text-2xl font-bold leading-none text-on-deep">
                          {hasSubjects ? (
                            <Odometer value={summary.conducted} format={formatInteger} />
                          ) : (
                            "—"
                          )}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-on-deep-soft">
                          Target
                        </dt>
                        <dd className="mt-1 inline-flex items-center gap-1.5 text-2xl font-bold leading-none text-on-deep lg:justify-end">
                          <span className="size-2 rounded-full bg-accent" aria-hidden />
                          {target}%
                        </dd>
                      </div>
                    </dl>
                  </div>
                </motion.section>

                {hasSubjects ? (
                  <motion.div variants={fadeUpItem} className="grid gap-5 lg:grid-cols-12">
                    <div data-tour="overall" className="rounded-2xl lg:col-span-8">
                      <OverallCard summary={summary} target={target} pulseToken={pulseToken} />
                    </div>
                    <div className="lg:col-span-4">
                      <TargetCard
                        target={target}
                        onTargetChange={handleTargetChange}
                        summary={summary}
                      />
                    </div>
                  </motion.div>
                ) : null}
              </motion.div>

              {courseCount > 0 ? (
                <section data-tour="subjects" aria-labelledby="subjects-heading">
                  <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <h2
                        id="subjects-heading"
                        className="text-lg font-bold tracking-[-0.02em] text-ink-strong"
                      >
                        Subjects
                      </h2>
                      <p className="mt-0.5 text-[13px] text-ink-soft" aria-live="polite">
                        {searching
                          ? `${visibleCount} of ${courseCount} subjects match`
                          : `${courseCount} ${courseCount === 1 ? "subject" : "subjects"}${
                              summary.status === "none"
                                ? ""
                                : ` · ${formatPercent(summary.percentage)} overall`
                            }`}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex items-center gap-3.5 text-xs text-ink-soft">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="size-2 rounded-full bg-safe" aria-hidden />
                          Safe
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="size-2 rounded-full bg-danger" aria-hidden />
                          Below target
                        </span>
                      </div>

                      {canSearch ? (
                        <div
                          className={`relative ml-auto h-11 overflow-hidden rounded-full border border-line bg-surface transition-[width] duration-300 ease-out ${
                            searchOpen ? "w-[min(264px,calc(100vw-72px))]" : "w-11 hover:bg-surface-2"
                          }`}
                        >
                          {searchOpen ? (
                            <>
                              <Search
                                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
                                aria-hidden
                              />
                              <input
                                ref={searchInputRef}
                                value={query}
                                onChange={(event) => setQuery(event.target.value)}
                                onKeyDown={(event) => {
                                  if (event.key === "Escape") closeSearch();
                                }}
                                type="search"
                                placeholder="Search subject or code"
                                aria-label="Search subjects"
                                className="h-full w-full bg-transparent pl-10 pr-10 text-sm text-ink outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
                              />
                              <button
                                type="button"
                                onClick={closeSearch}
                                aria-label="Close search"
                                className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-muted outline-none transition hover:bg-surface-2 hover:text-ink focus-visible:ring-4 focus-visible:ring-accent/25"
                              >
                                <X className="size-4" aria-hidden />
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setSearchOpen(true)}
                              aria-label="Search subjects"
                              title="Search subjects"
                              className="grid h-full w-full cursor-pointer place-items-center text-ink-soft outline-none transition hover:text-ink focus-visible:ring-4 focus-visible:ring-accent/25"
                            >
                              <Search className="size-[18px]" aria-hidden />
                            </button>
                          )}
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {unreadCount > 0 ? (
                    <p role="status" className="mb-4 text-[13px] font-semibold text-danger">
                      Attendance for {unreadCount} of {courseCount} subjects could not be read, so
                      the overall figures leave {unreadCount === 1 ? "it" : "them"} out.
                    </p>
                  ) : null}

                  {visibleCount > 0 ? (
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                      {visibleSubjects.map((subject, index) => (
                        <SubjectCard
                          key={`${subject.code ?? "subject"}-${subject.name}-${index}`}
                          subject={subject}
                          target={target}
                          index={index}
                        />
                      ))}
                      {visibleUnavailable.map((subject, index) => (
                        <UnavailableSubjectCard
                          key={`unread-${subject.code ?? ""}-${subject.name}-${index}`}
                          subject={subject}
                        />
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      compact
                      icon={Search}
                      title={`No subjects match “${needle}”`}
                      description="Try a shorter word, part of the subject name, or the subject code."
                      action={
                        <Button variant="secondary" size="sm" onClick={() => setQuery("")}>
                          Clear search
                        </Button>
                      }
                    />
                  )}
                </section>
              ) : (
                <section aria-labelledby="empty-subjects-heading">
                  <EmptyState
                    icon={Inbox}
                    title="No subject records found"
                    description="Contineo lists no registered subjects for you right now. This can happen before subjects are assigned or at the start of a term."
                    hint="Refresh in a little while, or check the official Contineo portal to confirm your subjects."
                    action={
                      <Button onClick={refresh} magnetic>
                        <RotateCw className="size-4" aria-hidden />
                        Refresh attendance
                      </Button>
                    }
                  />
                  <div className="mx-auto mt-5 flex max-w-md flex-col items-center gap-2">
                    <TargetSwitch value={target} onChange={handleTargetChange} disabled />
                    <p className="text-center text-xs leading-relaxed text-muted">
                      Target switching is off because there are no subject records yet.
                    </p>
                  </div>
                </section>
              )}
            </motion.div>
          )}
        </>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>GeNIE · Unofficial student utility</span>
            {justRefreshed ? (
              <span className="inline-flex items-center gap-1 font-semibold text-safe">
                <CheckDraw className="size-3.5" />
                Updated at {formatTime(data.fetchedAt)}
              </span>
            ) : (
              <span>Updated at {formatTime(data.fetchedAt)}</span>
            )}
          </p>
          <p>Always confirm your attendance on the official Contineo portal.</p>
        </div>
      </footer>

      <GuidedTour
        open={tour.isOpen}
        steps={tour.steps}
        index={tour.index}
        isLast={tour.isLast}
        onNext={tour.next}
        onBack={tour.back}
        onClose={tour.close}
      />
    </div>
  );
}
