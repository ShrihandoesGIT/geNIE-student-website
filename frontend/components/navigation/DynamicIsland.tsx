"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  CalendarDays,
  ClipboardCheck,
  GraduationCap,
  House,
  Library,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { useSession } from "@/components/providers/SessionProvider";
import { LANDING_SECTIONS, useActiveSection } from "./useActiveSection";
import styles from "./DynamicIsland.module.css";

/** Cursor zone at the top centre that opens the island, in pixels. */
const ZONE = { halfWidth: 110, height: 44 };
/** A brief pause before opening, so passing through to the browser tabs does nothing. */
const OPEN_DELAY = 90;
const CLOSE_DELAY = 350;
/** Slack around the open panel before the cursor counts as gone. */
const SLACK = 24;

interface Item {
  label: string;
  short: string;
  icon: LucideIcon;
  /** Items without a destination do not exist yet. */
  href?: string;
  soon?: boolean;
}

export function DynamicIsland() {
  const pathname = usePathname();
  const { session } = useSession();
  const reduce = useReducedMotion();
  const onLanding = pathname === "/";
  const section = useActiveSection(onLanding);

  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [size, setSize] = useState({ width: 0, height: 0 });
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLButtonElement>(null);
  const openRef = useRef(false);
  const openTimer = useRef<number>(0);
  const closeTimer = useRef<number>(0);
  /** Where focus should go after the next open or close, for keyboard users. */
  const focusNext = useRef<"panel" | "pill" | null>(null);

  const items: Item[] = [
    { label: "Home", short: "Home", icon: House, href: "/" },
    {
      label: "Attendance",
      short: "Attendance",
      icon: ClipboardCheck,
      href: session ? "/dashboard" : "/login",
    },
    { label: "SGPA and CGPA calculators", short: "SGPA · CGPA", icon: GraduationCap, soon: true },
    { label: "Campus Connect", short: "Campus", icon: Users, href: "/campus-connect", soon: true },
    { label: "Timetable", short: "Timetable", icon: CalendarDays, soon: true },
    { label: "Resources", short: "Resources", icon: Library, soon: true },
  ];

  const clearTimers = useCallback(() => {
    window.clearTimeout(openTimer.current);
    window.clearTimeout(closeTimer.current);
    openTimer.current = 0;
    closeTimer.current = 0;
  }, []);

  const show = useCallback(
    (next: boolean) => {
      clearTimers();
      openRef.current = next;
      setOpen(next);
      if (!next) setNotice("");
    },
    [clearTimers],
  );

  useEffect(() => show(false), [pathname, show]);
  useEffect(() => clearTimers, [clearTimers]);

  // The panel is laid out at full size even while closed, so the shell knows how far to grow.
  useEffect(() => {
    const node = panel.current;
    if (!node) return;
    const measure = () => setSize({ width: node.offsetWidth, height: node.offsetHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const target = focusNext.current;
    focusNext.current = null;
    if (target === "panel" && open) panel.current?.querySelector<HTMLElement>("a, button")?.focus();
    if (target === "pill" && !open) pill.current?.focus();
  }, [open]);

  // Mouse only: scrolling moves no pointer, so it can never open or flicker the island.
  useEffect(() => {
    const keyboardInside = () =>
      Boolean(root.current?.querySelector(":focus-visible"));

    const scheduleClose = () => {
      window.clearTimeout(openTimer.current);
      openTimer.current = 0;
      if (openRef.current && !closeTimer.current && !keyboardInside()) {
        closeTimer.current = window.setTimeout(() => show(false), CLOSE_DELAY);
      }
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || event.buttons) return;
      const { clientX: x, clientY: y } = event;
      const inZone =
        y <= ZONE.height && Math.abs(x - document.documentElement.clientWidth / 2) <= ZONE.halfWidth;
      const box = panel.current?.getBoundingClientRect();
      const inPanel =
        openRef.current &&
        box !== undefined &&
        x >= box.left - SLACK &&
        x <= box.right + SLACK &&
        y <= box.bottom + SLACK;

      if (!inZone && !inPanel) return scheduleClose();
      window.clearTimeout(closeTimer.current);
      closeTimer.current = 0;
      if (!openRef.current && !openTimer.current) {
        openTimer.current = window.setTimeout(() => show(true), OPEN_DELAY);
      }
    };
    const onDown = (event: PointerEvent) => {
      if (openRef.current && !root.current?.contains(event.target as Node)) show(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !openRef.current) return;
      if (root.current?.contains(document.activeElement)) focusNext.current = "pill";
      show(false);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    document.documentElement.addEventListener("pointerleave", scheduleClose);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
      document.documentElement.removeEventListener("pointerleave", scheduleClose);
    };
  }, [show]);

  function openFromPill(event: MouseEvent) {
    // A click with no detail came from the keyboard.
    if (event.detail === 0) focusNext.current = "panel";
    show(true);
  }

  const itemClass = (active: boolean) =>
    `group flex min-h-[68px] w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl px-1 py-2 text-center text-[11.5px] font-semibold leading-tight transition-colors ${
      active
        ? "bg-[#b74732] text-[#faf7ef]"
        : "text-[#33493d] hover:bg-[#20382e]/10 hover:text-[#20382e]"
    }`;

  return (
    <div
      ref={root}
      onBlur={(event) => {
        // Tabbing out closes it; a mouse user is handled by the cursor tracking.
        if (event.relatedTarget && !root.current?.contains(event.relatedTarget)) show(false);
      }}
      className="pointer-events-none fixed inset-x-0 top-0.5 z-[60] flex justify-center md:top-2"
    >
      <motion.div
        initial={false}
        animate={{
          width: open ? size.width : 64,
          height: open ? size.height : 24,
          borderRadius: open ? 28 : 12,
        }}
        transition={
          reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32, mass: 0.8 }
        }
        className={`pointer-events-auto relative overflow-hidden ${styles.shell}`}
      >
        <button
          ref={pill}
          type="button"
          onClick={openFromPill}
          aria-expanded={open}
          aria-controls="genie-island"
          aria-label="Open navigation"
          className={`absolute inset-0 flex cursor-pointer items-center justify-center gap-1.5 ${
            open ? "invisible" : ""
          }`}
        >
          <span aria-hidden className={`size-1.5 rounded-full ${styles.dot}`} />
          <span aria-hidden className="text-[12px] font-extrabold leading-none tracking-[-0.03em]">
            G<span className="text-[#b74732]">.</span>
          </span>
        </button>

        <div
          ref={panel}
          id="genie-island"
          inert={!open}
          className={`absolute left-1/2 top-0 w-[min(680px,calc(100vw-16px))] -translate-x-1/2 p-2 transition-opacity duration-200 ${
            open ? "opacity-100 delay-75" : "invisible opacity-0"
          }`}
        >
          <nav aria-label="GeNIE navigation">
            <ul className="grid grid-cols-3 gap-1 sm:grid-cols-6">
              {items.map(({ label, short, icon: Icon, href, soon }) => {
                const active = href !== undefined && pathname === href;
                const body = (
                  <>
                    <Icon
                      className="size-5 transition-transform duration-200 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:scale-110"
                      aria-hidden
                    />
                    <span aria-hidden>{short}</span>
                    {soon ? (
                      <span
                        aria-hidden
                        className="text-[9px] font-bold uppercase tracking-[0.14em] text-current"
                      >
                        Soon
                      </span>
                    ) : null}
                  </>
                );
                const name = soon ? `${label}, coming soon` : label;
                return (
                  <li key={label}>
                    {href ? (
                      <Link
                        href={href === "/" && onLanding ? "/#home" : href}
                        onClick={() => show(false)}
                        aria-label={name}
                        aria-current={active ? "page" : undefined}
                        title={name}
                        className={itemClass(active)}
                      >
                        {body}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setNotice(`${label} ${label.endsWith("calculators") ? "are" : "is"} coming soon.`)
                        }
                        aria-label={name}
                        title={name}
                        className={itemClass(false)}
                      >
                        {body}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          {onLanding ? (
            <nav
              aria-label="Page sections"
              className="mt-1 flex flex-wrap justify-center gap-1 border-t border-[#20382e]/15 pt-2"
            >
              {LANDING_SECTIONS.map(({ id, label }) => (
                <a
                  key={id}
                  href={`#${id}`}
                  onClick={() => show(false)}
                  aria-current={section === id ? "location" : undefined}
                  className={`rounded-full px-3 py-1.5 text-[12px] font-semibold transition-colors hover:text-[#b74732] ${
                    section === id ? "bg-[#20382e] text-[#faf7ef]" : "text-[#33493d]"
                  }`}
                >
                  {label}
                </a>
              ))}
            </nav>
          ) : null}

          <div className="flex items-center justify-between gap-2 pl-3">
            <p role="status" className="text-[12px] font-semibold text-[#b74732]">
              {notice}
            </p>
            <button
              type="button"
              onClick={(event) => {
                if (event.detail === 0) focusNext.current = "pill";
                show(false);
              }}
              aria-label="Close navigation"
              className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-[#33493d] hover:bg-[#20382e]/10 hover:text-[#20382e] md:size-7"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
