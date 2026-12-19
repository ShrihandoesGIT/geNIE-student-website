"use client";

import { useCallback, useEffect, useState } from "react";

export interface TourStep {
  /** CSS selector of the element to highlight. */
  target: string;
  title: string;
  body: string;
}

interface UseTourOptions {
  steps: TourStep[];
  /** localStorage key that remembers the tour was finished or skipped. */
  storageKey: string;
  autoStart?: boolean;
  startDelayMs?: number;
}

const isDone = (key: string): boolean => {
  try {
    return window.localStorage.getItem(key) === "done";
  } catch {
    // Storage blocked: do not auto-start on every visit.
    return true;
  }
};

const markDone = (key: string) => {
  try {
    window.localStorage.setItem(key, "done");
  } catch {
    // Tour state is optional.
  }
};

export function useTour({
  steps,
  storageKey,
  autoStart = true,
  startDelayMs = 650,
}: UseTourOptions) {
  const [isOpen, setIsOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [activeSteps, setActiveSteps] = useState<TourStep[]>(steps);

  const availableSteps = useCallback(
    () => steps.filter((step) => document.querySelector(step.target)),
    [steps],
  );

  const open = useCallback(() => {
    const available = availableSteps();
    if (available.length === 0) return;
    setActiveSteps(available);
    setIndex(0);
    setIsOpen(true);
  }, [availableSteps]);

  const close = useCallback(() => {
    setIsOpen(false);
    markDone(storageKey);
  }, [storageKey]);

  const next = useCallback(() => {
    if (index >= activeSteps.length - 1) {
      setIsOpen(false);
      markDone(storageKey);
      return;
    }
    setIndex((current) => current + 1);
  }, [index, activeSteps.length, storageKey]);

  const back = useCallback(() => {
    setIndex((current) => Math.max(0, current - 1));
  }, []);

  // First visit: open the tour once the page has settled.
  useEffect(() => {
    if (!autoStart || isDone(storageKey)) return;
    const timer = setTimeout(() => {
      const available = steps.filter((step) => document.querySelector(step.target));
      if (available.length === 0) return;
      setActiveSteps(available);
      setIndex(0);
      setIsOpen(true);
    }, startDelayMs);
    return () => clearTimeout(timer);
  }, [autoStart, startDelayMs, storageKey, steps]);

  return {
    isOpen,
    index,
    steps: activeSteps,
    open,
    close,
    next,
    back,
    isLast: index >= activeSteps.length - 1,
  };
}
