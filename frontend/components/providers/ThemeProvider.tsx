"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { THEME_COOKIE, THEME_STORAGE_KEY } from "@/lib/theme";

export type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function persistTheme(theme: Theme) {
  document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=31536000; SameSite=Lax`;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // The cookie still remembers the theme when storage is blocked.
  }
}

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  // The server renders the theme from the cookie; this effect syncs storage
  // and first-visit system preference.
  const [theme, setThemeState] = useState<Theme>("light");

  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    } catch {
      stored = null;
    }
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const resolved: Theme =
      stored === "dark" || stored === "light"
        ? stored
        : systemDark
          ? "dark"
          : "light";
    applyTheme(resolved);
    persistTheme(resolved);
    setThemeState(resolved);
  }, []);

  const commitTheme = useCallback((next: Theme) => {
    applyTheme(next);
    persistTheme(next);
    setThemeState(next);
  }, []);

  const setTheme = useCallback(
    (next: Theme) => {
      if (next === theme) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (
        typeof document.startViewTransition === "function" &&
        !reduce &&
        !document.hidden
      ) {
        try {
          const transition = document.startViewTransition(() => {
            flushSync(() => commitTheme(next));
          });
          transition.finished.catch(() => {});
          return;
        } catch {
          // Fall through to a plain switch.
        }
      }
      commitTheme(next);
    },
    [theme, commitTheme],
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  const value = useMemo(
    () => ({ theme, toggleTheme, setTheme }),
    [theme, toggleTheme, setTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside <ThemeProvider>.");
  return context;
}
