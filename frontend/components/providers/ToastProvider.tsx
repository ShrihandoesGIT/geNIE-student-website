"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react";

export type ToastTone = "success" | "info" | "warning" | "error";

export interface ToastOptions {
  title: string;
  description?: string;
  tone?: ToastTone;
  durationMs?: number;
}

interface ToastItem {
  id: number;
  title: string;
  description: string;
  tone: ToastTone;
  durationMs: number;
}

const TONE_META = {
  success: { icon: CircleCheck, accent: "bg-safe", iconColor: "text-safe", label: "Success" },
  info: { icon: Info, accent: "bg-accent", iconColor: "text-brand", label: "Information" },
  warning: { icon: TriangleAlert, accent: "bg-warn", iconColor: "text-warn", label: "Warning" },
  error: { icon: CircleAlert, accent: "bg-danger", iconColor: "text-danger", label: "Error" },
} as const;

interface ToastContextValue {
  toast: (options: ToastOptions) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

let nextToastId = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  useEffect(() => {
    setMounted(true);
    const map = timers.current;
    return () => {
      map.forEach((timer) => clearTimeout(timer));
      map.clear();
    };
  }, []);

  const dismiss = useCallback((id: number) => {
    setToasts((list) => list.filter((item) => item.id !== id));
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  const toast = useCallback(
    (options: ToastOptions) => {
      const id = ++nextToastId;
      const tone = options.tone ?? "info";
      const durationMs = options.durationMs ?? (tone === "error" ? 6500 : 4200);
      const item: ToastItem = {
        id,
        title: options.title,
        description: options.description ?? "",
        tone,
        durationMs,
      };
      // Keep at most three toasts on screen.
      setToasts((list) => [...list.slice(-2), item]);
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), durationMs),
      );
    },
    [dismiss],
  );

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {mounted
        ? createPortal(
            <div
              aria-live="polite"
              aria-atomic="false"
              className="pointer-events-none fixed inset-x-0 bottom-0 z-[70] flex flex-col items-center gap-2 p-4 pb-20 sm:inset-x-auto sm:right-5 sm:bottom-20 sm:items-end sm:p-0"
            >
              <AnimatePresence initial={false}>
                {toasts.map((item) => {
                  const meta = TONE_META[item.tone];
                  const Icon = meta.icon;
                  return (
                    <motion.div
                      key={item.id}
                      layout
                      role={item.tone === "error" ? "alert" : "status"}
                      initial={{ opacity: 0, y: 16, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, x: 24, scale: 0.97 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="pointer-events-auto relative flex w-full max-w-sm items-start gap-3 overflow-hidden rounded-2xl border border-line bg-surface p-3.5 pl-4 shadow-lift"
                    >
                      <span aria-hidden className={`absolute inset-y-0 left-0 w-1 ${meta.accent}`} />
                      <Icon className={`mt-0.5 size-[18px] shrink-0 ${meta.iconColor}`} aria-hidden />
                      <div className="min-w-0 flex-1">
                        <p className="text-[13.5px] font-semibold leading-snug text-ink-strong">
                          {item.title}
                        </p>
                        {item.description ? (
                          <p className="mt-0.5 text-[12.5px] leading-relaxed text-ink-soft">
                            {item.description}
                          </p>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        onClick={() => dismiss(item.id)}
                        aria-label={`Dismiss ${meta.label.toLowerCase()} notification`}
                        className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-muted outline-none transition hover:bg-surface-2 hover:text-ink focus-visible:ring-4 focus-visible:ring-accent/25"
                      >
                        <X className="size-4" aria-hidden />
                      </button>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>,
            document.body,
          )
        : null}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside <ToastProvider>.");
  return context;
}
