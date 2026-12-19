"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";
import { useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import type { TourStep } from "@/hooks/useTour";

interface GuidedTourProps {
  open: boolean;
  steps: TourStep[];
  index: number;
  isLast: boolean;
  onNext: () => void;
  onBack: () => void;
  onClose: () => void;
}

interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

const PAD = 8;
const TOOLTIP_GAP = 14;
const TOOLTIP_MAX_WIDTH = 344;

export function GuidedTour({
  open,
  steps,
  index,
  isLast,
  onNext,
  onBack,
  onClose,
}: GuidedTourProps) {
  const [mounted, setMounted] = useState(false);
  const [box, setBox] = useState<Box | null>(null);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const step = steps[index];

  useEffect(() => setMounted(true), []);

  const measure = useCallback(() => {
    if (!step) return;
    const el = document.querySelector(step.target);
    if (!el) {
      setBox(null);
      return;
    }
    const rect = el.getBoundingClientRect();
    setBox({
      top: rect.top - PAD,
      left: rect.left - PAD,
      width: rect.width + PAD * 2,
      height: rect.height + PAD * 2,
    });
  }, [step]);

  // Bring the target into view on each step, then keep the highlight in sync.
  useEffect(() => {
    if (!open || !step) return;
    const el = document.querySelector(step.target);
    if (!el) {
      setBox(null);
      return;
    }
    const rect = el.getBoundingClientRect();
    const inView = rect.top > 84 && rect.bottom < window.innerHeight - 84;
    if (!inView) {
      el.scrollIntoView({
        block: "center",
        inline: "nearest",
        behavior: reduce ? "auto" : "smooth",
      });
    }
    measure();
    const raf = requestAnimationFrame(measure);
    const settle = setTimeout(measure, reduce ? 40 : 440);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(settle);
    };
  }, [open, step, measure, reduce]);

  useEffect(() => {
    if (!open) return;
    let raf = 0;
    const schedule = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        measure();
      });
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [open, measure]);

  // Place the tooltip below the target when it fits, otherwise above or clamped.
  useLayoutEffect(() => {
    if (!open || !box) return;
    const node = tooltipRef.current;
    const height = node?.offsetHeight ?? 220;
    const width = Math.min(TOOLTIP_MAX_WIDTH, window.innerWidth - 32);
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const centered = box.left + box.width / 2 - width / 2;
    const left = Math.max(16, Math.min(vw - width - 16, centered));
    const below = box.top + box.height + TOOLTIP_GAP;
    const above = box.top - TOOLTIP_GAP - height;
    let top: number;
    if (below + height <= vh - 12) top = below;
    else if (above >= 12) top = above;
    else top = Math.max(12, Math.min(vh - height - 12, below));
    setCoords({ top, left });
  }, [open, box, index]);

  // Keyboard: Escape skips, arrows move between steps, Tab stays inside the card.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        onNext();
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        onBack();
        return;
      }
      if (event.key === "Tab") {
        const node = tooltipRef.current;
        if (!node) return;
        const focusable = node.querySelectorAll<HTMLElement>("button:not([disabled])");
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;
        if (event.shiftKey && (active === first || active === node)) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onNext, onBack, onClose]);

  useEffect(() => {
    if (!open) return;
    tooltipRef.current?.focus({ preventScroll: true });
  }, [open, index]);

  if (!mounted || !open || !step) return null;

  const tooltipStyle: CSSProperties =
    box && coords
      ? { top: coords.top, left: coords.left }
      : { top: "50%", left: "50%", transform: "translate(-50%, -50%)" };

  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-[80]">
      {box ? (
        <div
          aria-hidden
          className="pointer-events-none fixed rounded-2xl border-2 border-accent transition-[top,left,width,height] duration-300 ease-out"
          style={{
            top: box.top,
            left: box.left,
            width: box.width,
            height: box.height,
            boxShadow:
              "0 0 0 9999px rgba(5, 20, 38, 0.7), 0 0 0 6px rgba(183, 71, 50, 0.2)",
          }}
        />
      ) : (
        <div aria-hidden className="fixed inset-0 bg-deep-3/75" />
      )}

      <div
        ref={tooltipRef}
        role="dialog"
        aria-modal="false"
        aria-labelledby="tour-title"
        aria-describedby="tour-body"
        tabIndex={-1}
        style={{ ...tooltipStyle, zIndex: 82 }}
        className="pointer-events-auto fixed w-[min(344px,calc(100vw-32px))] rounded-2xl border border-line bg-surface p-4 text-ink shadow-lift outline-none"
      >
        <div className="flex items-center justify-between gap-3">
          <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-brand">
            Quick tour
          </span>
          <span className="text-[11px] font-medium tabular-nums text-muted">
            Step {index + 1} of {steps.length}
          </span>
        </div>

        <div className="mt-2 flex gap-1.5" aria-hidden>
          {steps.map((_, stepIndex) => (
            <span
              key={stepIndex}
              className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                stepIndex === index
                  ? "bg-accent"
                  : stepIndex < index
                    ? "bg-brand/60"
                    : "bg-line-strong"
              }`}
            />
          ))}
        </div>

        <h2
          id="tour-title"
          className="mt-3 text-[17px] font-bold tracking-[-0.015em] text-ink-strong"
        >
          {step.title}
        </h2>
        <p id="tour-body" className="mt-1.5 text-[13.5px] leading-relaxed text-ink-soft">
          {step.body}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 cursor-pointer items-center rounded-full px-3 text-[13px] font-semibold text-ink-soft outline-none transition hover:bg-surface-2 hover:text-ink focus-visible:ring-4 focus-visible:ring-accent/25"
          >
            Skip tour
          </button>
          <div className="flex items-center gap-2">
            {index > 0 ? (
              <button
                type="button"
                onClick={onBack}
                aria-label="Previous step"
                className="grid size-10 cursor-pointer place-items-center rounded-full border border-line bg-surface text-ink-soft outline-none transition hover:border-line-strong hover:bg-surface-2 hover:text-ink focus-visible:ring-4 focus-visible:ring-accent/25"
              >
                <ArrowLeft className="size-4" aria-hidden />
              </button>
            ) : null}
            <button
              type="button"
              onClick={onNext}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-deep px-4 text-[13px] font-semibold text-on-deep outline-none transition hover:bg-deep-2 focus-visible:ring-4 focus-visible:ring-accent/30"
            >
              {isLast ? (
                <>
                  Done <Check className="size-4" aria-hidden />
                </>
              ) : (
                <>
                  Next <ArrowRight className="size-4" aria-hidden />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
