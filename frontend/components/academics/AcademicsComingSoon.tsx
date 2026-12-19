"use client";

import { Calculator, LineChart } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { SectionNav } from "@/components/navigation/SectionNav";
import { ThemeToggle } from "@/components/navigation/ThemeToggle";

const CALCULATORS = [
  {
    icon: Calculator,
    title: "SGPA Calculator",
    text: "One semester, worked out from your course credits and grades.",
  },
  {
    icon: LineChart,
    title: "CGPA Calculator",
    text: "Your semesters brought together into one overall picture.",
  },
];

/** A preview only: no inputs and no numbers until the calculators are released. */
export function AcademicsComingSoon() {
  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <header data-island-space className="sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
          <Logo compact />
          <ThemeToggle />
        </div>
        <SectionNav />
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 pb-16 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <section className="relative isolate overflow-hidden rounded-3xl bg-deep p-6 text-on-deep shadow-lift sm:p-10">
          <div aria-hidden className="absolute inset-0 -z-10 bg-blueprint opacity-70" />
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold">
            <span className="size-1.5 rounded-full bg-accent" aria-hidden />
            Coming Soon
          </span>
          <h1 className="mt-4 font-serif text-[2rem] font-medium leading-tight sm:text-[2.8rem]">
            Academic Performance
          </h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-on-deep-soft">
            The SGPA and CGPA calculators are still being prepared. They are not available yet.
          </p>
        </section>

        <ul className="grid gap-4 sm:grid-cols-2">
          {CALCULATORS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="rounded-3xl border border-line bg-surface p-6 shadow-card">
              <Icon className="size-7 text-accent" aria-hidden />
              <h2 className="mt-5 font-serif text-2xl font-medium text-ink-strong">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{text}</p>
              <p className="mt-5 text-[10.5px] font-bold uppercase tracking-[0.2em] text-accent">
                Coming soon
              </p>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
