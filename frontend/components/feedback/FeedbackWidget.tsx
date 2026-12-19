"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, X } from "lucide-react";
import { useSession } from "@/components/providers/SessionProvider";
import { Button } from "@/components/ui/Button";
import { SelectField } from "@/components/ui/Field";
import { FEEDBACK_TYPES, submitFeedback, type Feedback } from "@/lib/feedback";

const EMPTY: Feedback = { type: "general", message: "" };

/** Floating feedback button and panel, on app pages (not the landing or sign-in pages). */
export function FeedbackWidget() {
  const pathname = usePathname();
  const { session } = useSession();
  const usn = session?.credentials.usn;
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<Feedback>(EMPTY);
  const [notice, setNotice] = useState<string | null>(null);

  // A draft belongs to whoever typed it: drop it when the account changes.
  useEffect(() => {
    setDraft(EMPTY);
    setNotice(null);
  }, [usn]);

  if (pathname === "/" || pathname === "/login") return null;

  function edit(change: Partial<Feedback>) {
    setDraft((current) => ({ ...current, ...change }));
    setNotice(null);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!draft.message.trim()) {
      setNotice("Write a message first.");
      return;
    }
    const result = await submitFeedback(draft);
    if (result.sent) {
      setDraft(EMPTY);
      setNotice("Thanks. Your feedback was sent.");
    } else {
      setNotice(result.reason);
    }
  }

  return (
    <>
      {/* Room to scroll the last content clear of the button. */}
      <div aria-hidden className="h-20" />

      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-label="Send feedback"
        title="Send feedback"
        aria-haspopup="dialog"
        className="fixed bottom-4 right-4 z-40 grid size-12 cursor-pointer place-items-center rounded-full bg-deep text-on-deep shadow-[0_0_0_1px_rgba(183,71,50,0.45),0_14px_30px_-12px_rgba(32,56,46,0.85)] outline-none transition hover:bg-deep-2 focus-visible:ring-4 focus-visible:ring-accent/45 motion-safe:hover:-translate-y-0.5 sm:bottom-5 sm:right-5"
      >
        <MessageCircle className="size-5" aria-hidden />
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="feedback-title"
        onClick={(event) => {
          // A click on the backdrop lands on the dialog itself.
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[min(420px,calc(100vw-2rem))] overflow-y-auto rounded-2xl border border-line bg-surface p-0 text-ink shadow-lift backdrop:bg-deep-3/75"
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4 p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-muted">
                Feedback form preview
              </span>
              <h2 id="feedback-title" className="mt-1 text-lg font-bold text-ink-strong">
                We&apos;d love your feedback!
              </h2>
              <p className="mt-0.5 text-[13px] text-ink-soft">Help us make GeNIE better.</p>
            </div>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label="Close feedback"
              className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full text-muted outline-none transition hover:bg-surface-2 hover:text-ink focus-visible:ring-4 focus-visible:ring-accent/25"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>

          <p className="rounded-xl bg-accent-soft px-3 py-2 text-[12.5px] leading-relaxed text-ink">
            Sending isn&apos;t available yet. Your text stays here only until you reload or log out.
          </p>

          <SelectField
            id="feedback-type"
            label="Feedback type"
            options={FEEDBACK_TYPES}
            value={draft.type}
            onChange={(event) => edit({ type: event.target.value as Feedback["type"] })}
          />

          <div className="space-y-1.5">
            <label htmlFor="feedback-message" className="block text-sm font-semibold text-ink-strong">
              Message
            </label>
            <textarea
              id="feedback-message"
              rows={4}
              maxLength={2000}
              value={draft.message}
              onChange={(event) => edit({ message: event.target.value })}
              placeholder="Tell us what's on your mind..."
              className="w-full resize-y rounded-xl border border-line bg-surface px-4 py-3 text-[15px] text-ink outline-none transition placeholder:text-muted hover:border-line-strong focus:border-accent focus:ring-4 focus:ring-accent/20"
            />
          </div>

          <p role="status" className="text-[13px] font-semibold text-ink-strong empty:hidden">
            {notice}
          </p>

          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => dialog.current?.close()}>
              Close
            </Button>
            <Button type="submit" size="sm">
              Submit
            </Button>
          </div>
        </form>
      </dialog>
    </>
  );
}
