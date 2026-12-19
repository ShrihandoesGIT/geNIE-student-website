"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { IconSwap } from "@/components/ui/IconSwap";

/** Toggles light and dark themes. The wipe transition runs from ThemeProvider. */
export function ThemeToggle({
  tone = "surface",
  className = "",
}: {
  tone?: "surface" | "onDeep";
  className?: string;
}) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const label = isDark ? "Switch to light theme" : "Switch to dark theme";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={`grid size-10 shrink-0 cursor-pointer place-items-center rounded-full outline-none transition focus-visible:ring-4 focus-visible:ring-accent/35 active:scale-95 ${
        tone === "onDeep"
          ? "border border-white/15 bg-white/10 text-on-deep hover:bg-white/20"
          : "border border-line bg-surface text-ink hover:border-line-strong hover:bg-surface-2"
      } ${className}`}
    >
      <IconSwap swapKey={isDark ? "sun" : "moon"}>
        {isDark ? (
          <Sun className="size-[18px]" aria-hidden />
        ) : (
          <Moon className="size-[18px]" aria-hidden />
        )}
      </IconSwap>
    </button>
  );
}
