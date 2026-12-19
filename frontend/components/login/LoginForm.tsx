"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  Compass,
  Eye,
  EyeOff,
  Hash,
  IdCard,
  Loader2,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DecodeText } from "@/components/ui/DecodeText";
import { ErrorDetails } from "@/components/ui/ErrorDetails";
import { ErrorGlyph } from "@/components/ui/ErrorGlyph";
import { SelectField, TextField } from "@/components/ui/Field";
import { IconSwap } from "@/components/ui/IconSwap";
import { GuidedTour } from "@/components/onboarding/GuidedTour";
import { LOGIN_TOUR_KEY, LOGIN_TOUR_STEPS } from "@/components/onboarding/tourSteps";
import { useSession } from "@/components/providers/SessionProvider";
import { useTour } from "@/hooks/useTour";
import { API_CONFIG, ID_TYPE_OPTIONS } from "@/lib/api/config";
import {
  describeAttendanceError,
  toAttendanceApiError,
  type AttendanceErrorCode,
  type ErrorPresentation,
} from "@/lib/api/errors";
import { warmUpBackend } from "@/lib/api/attendanceService";
import { loadAttendance } from "@/lib/attendanceClient";
import {
  normalizeLast4,
  normalizeUsn,
  toCredentials,
  validateLoginForm,
  type LoginFormErrors,
  type LoginFormValues,
} from "@/lib/validation";

interface FormError extends ErrorPresentation {
  code: AttendanceErrorCode;
}

const FIELD_ORDER = ["usn", "dob", "last4", "idType"] as const;

function fieldElementId(field: (typeof FIELD_ORDER)[number]): string {
  return field === "idType" ? "id-type" : field;
}

export function LoginForm() {
  const router = useRouter();
  const { session, signIn } = useSession();
  const tour = useTour({ steps: LOGIN_TOUR_STEPS, storageKey: LOGIN_TOUR_KEY });

  const [values, setValues] = useState<LoginFormValues>({
    usn: "",
    dob: "",
    last4: "",
    idType: ID_TYPE_OPTIONS[0].value,
  });
  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [formError, setFormError] = useState<FormError | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isWakingUp, setIsWakingUp] = useState(false);
  const [showLast4, setShowLast4] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const formErrorRef = useRef<HTMLDivElement>(null);

  // If a session already exists (for example, the user pressed Back), skip sign-in.
  useEffect(() => {
    if (session) router.replace("/dashboard");
  }, [session, router]);

  useEffect(() => {
    // Live mode only: wake a sleeping server while the student types.
    // Credential-free GET /health, sent once, result ignored.
    warmUpBackend();
    return () => abortRef.current?.abort();
  }, []);

  // The submit button is disabled while signing in, so focus can drop to the
  // page when a request fails. Move it to the alert so the error is announced.
  useEffect(() => {
    if (formError) formErrorRef.current?.focus({ preventScroll: true });
  }, [formError]);

  function updateField(field: keyof LoginFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
    setFormError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const nextErrors = validateLoginForm(values);
    setErrors(nextErrors);
    setFormError(null);

    const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field]);
    if (firstInvalid) {
      document.getElementById(fieldElementId(firstInvalid))?.focus();
      return;
    }

    const credentials = toCredentials(values);
    const controller = new AbortController();
    abortRef.current = controller;
    setIsSubmitting(true);
    setIsWakingUp(false);

    const wakeTimer = setTimeout(() => setIsWakingUp(true), API_CONFIG.wakingUpAfterMs);

    try {
      const data = await loadAttendance(credentials, { signal: controller.signal });
      if (controller.signal.aborted) return;
      signIn(credentials, data);
      router.replace("/dashboard");
    } catch (caught) {
      if (controller.signal.aborted) return;
      const apiError = toAttendanceApiError(caught);
      setFormError({ ...describeAttendanceError(apiError), code: apiError.code });
    } finally {
      clearTimeout(wakeTimer);
      if (abortRef.current === controller) abortRef.current = null;
      if (!controller.signal.aborted) {
        setIsSubmitting(false);
        setIsWakingUp(false);
      }
    }
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-[460px]"
      >
        <div className="rounded-3xl border border-line bg-surface p-6 shadow-card sm:p-8">
          <div className="mb-6 flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand">
                Contineo sign in
              </p>
              <DecodeText
                as="h2"
                text="Enter your student details"
                durationMs={520}
                className="mt-2 block text-2xl font-bold tracking-[-0.03em] text-ink-strong"
              />
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                Use the same details you use on the Contineo portal.
              </p>
            </div>
            <button
              type="button"
              onClick={tour.open}
              className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-xs font-semibold text-brand outline-none transition hover:border-accent/50 hover:bg-accent-soft focus-visible:ring-4 focus-visible:ring-accent/25"
            >
              <Compass className="size-3.5" aria-hidden />
              Take a tour
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div data-tour="usn">
              <TextField
                id="usn"
                label="USN"
                icon={IdCard}
                placeholder="e.g. 2026CS0417"
                value={values.usn}
                onChange={(event) => updateField("usn", normalizeUsn(event.target.value))}
                error={errors.usn}
                hint="Your 10-character University Seat Number. It finds your attendance record on Contineo."
                autoCapitalize="characters"
                autoComplete="off"
                spellCheck={false}
                maxLength={10}
                className="font-mono uppercase tracking-wide placeholder:font-sans placeholder:normal-case placeholder:tracking-normal"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div data-tour="dob">
                <TextField
                  id="dob"
                  label="Date of birth"
                  icon={CalendarDays}
                  type="date"
                  value={values.dob}
                  onChange={(event) => updateField("dob", event.target.value)}
                  error={errors.dob}
                  hint="Contineo asks for your date of birth to verify you."
                  autoComplete="off"
                />
              </div>
              <div data-tour="last4">
                <TextField
                  id="last4"
                  label="Last four digits"
                  icon={Hash}
                  placeholder="••••"
                  type={showLast4 ? "text" : "password"}
                  value={values.last4}
                  onChange={(event) => updateField("last4", normalizeLast4(event.target.value))}
                  error={errors.last4}
                  hint="The last 4 digits Contineo asks for at sign-in."
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={4}
                  className="font-mono tracking-[0.18em] placeholder:font-sans placeholder:tracking-[0.18em]"
                  trailing={
                    <button
                      type="button"
                      onClick={() => setShowLast4((shown) => !shown)}
                      aria-label={showLast4 ? "Hide last four digits" : "Show last four digits"}
                      aria-pressed={showLast4}
                      className="grid size-9 cursor-pointer place-items-center rounded-lg text-muted outline-none transition hover:bg-surface-2 hover:text-ink focus-visible:ring-4 focus-visible:ring-accent/25"
                    >
                      <IconSwap swapKey={showLast4 ? "shown" : "hidden"}>
                        {showLast4 ? (
                          <EyeOff className="size-4" aria-hidden />
                        ) : (
                          <Eye className="size-4" aria-hidden />
                        )}
                      </IconSwap>
                    </button>
                  }
                />
              </div>
            </div>

            <div data-tour="id-type">
              <SelectField
                id="id-type"
                label="ID type"
                icon={IdCard}
                options={ID_TYPE_OPTIONS}
                value={values.idType}
                onChange={(event) => updateField("idType", event.target.value)}
                error={errors.idType}
                hint="Choose the same verification type registered in Contineo (father, mother or guardian mobile last four digits)."
              />
            </div>

            <div className="space-y-2 pt-1" data-tour="submit">
              <Button
                type="submit"
                size="lg"
                magnetic
                disabled={isSubmitting}
                aria-busy={isSubmitting}
                className="w-full"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-[18px] animate-spin" aria-hidden />
                    Signing in…
                  </>
                ) : (
                  <>
                    View my attendance
                    <ArrowRight className="size-[18px]" aria-hidden />
                  </>
                )}
              </Button>

              {/* Reserved space keeps the button in place while status text changes. */}
              <div className="flex min-h-[2.5rem] items-start justify-center" aria-live="polite">
                <AnimatePresence mode="wait" initial={false}>
                  {isSubmitting && isWakingUp ? (
                    <motion.p
                      key="waking"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex items-start gap-2 text-center text-[12.5px] leading-relaxed text-ink-soft"
                    >
                      <span
                        className="mt-1.5 size-1.5 shrink-0 animate-pulse rounded-full bg-accent"
                        aria-hidden
                      />
                      <span>
                        <span className="font-semibold text-ink-strong">
                          Still working...
                        </span>{" "}
                        Contineo is read one subject at a time. If the server was asleep, this can
                        take up to 90 seconds.
                      </span>
                    </motion.p>
                  ) : isSubmitting ? (
                    <motion.p
                      key="fetching"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center gap-2 text-[12.5px] text-ink-soft"
                    >
                      <Loader2 className="size-3.5 animate-spin text-brand" aria-hidden />
                      Contacting the attendance server…
                    </motion.p>
                  ) : (
                    <motion.p
                      key="idle"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-center text-[12.5px] leading-relaxed text-muted"
                    >
                      The first request can take up to 90 seconds if the server is asleep.
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Error sits below the submit button so the button never moves. */}
            <AnimatePresence initial={false}>
              {formError ? (
                <motion.div
                  key="form-error"
                  ref={formErrorRef}
                  role="alert"
                  tabIndex={-1}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="rounded-2xl outline-none focus-visible:ring-4 focus-visible:ring-accent/25"
                >
                  <div className="flex gap-3 rounded-2xl border border-danger/25 bg-danger-soft px-4 py-3">
                    <ErrorGlyph
                      icon={formError.icon}
                      className="mt-0.5 size-[18px] shrink-0 text-danger"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold text-ink-strong">
                        {formError.title}
                      </p>
                      <div className="mt-1">
                        <ErrorDetails error={formError} compact />
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </form>

          <div className="mt-4 border-t border-line pt-5" data-tour="privacy">
            <p className="flex items-start gap-2.5 text-[13px] leading-relaxed text-ink-soft">
              <Lock className="mt-0.5 size-3.5 shrink-0 text-brand" aria-hidden />
              <span>
                Your credentials are used only to retrieve your attendance. They are not saved in
                your browser&apos;s persistent storage.
              </span>
            </p>
          </div>
        </div>

        <p className="mt-4 text-center text-[13px]">
          <Link
            href="/academics"
            className="rounded-full font-semibold text-brand underline-offset-4 outline-none hover:underline focus-visible:ring-4 focus-visible:ring-accent/25"
          >
            SGPA and CGPA calculator, no sign-in needed
          </Link>
          <span aria-hidden> · </span>
          <Link
            href="/campus-connect"
            className="rounded-full font-semibold text-brand underline-offset-4 outline-none hover:underline focus-visible:ring-4 focus-visible:ring-accent/25"
          >
            Campus Connect (coming soon)
          </Link>
        </p>

        <p className="mt-4 text-center text-xs text-muted">
          Unofficial student utility. Always confirm on the official Contineo portal.
        </p>
      </motion.div>

      <GuidedTour
        open={tour.isOpen}
        steps={tour.steps}
        index={tour.index}
        isLast={tour.isLast}
        onNext={tour.next}
        onBack={tour.back}
        onClose={tour.close}
      />
    </>
  );
}
