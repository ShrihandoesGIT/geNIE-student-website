"use client";

import { motion } from "framer-motion";
import { Globe, Search, Users } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { fadeUpItem, staggerContainer } from "@/components/dashboard/motion";
import { SectionNav } from "@/components/navigation/SectionNav";
import { ThemeToggle } from "@/components/navigation/ThemeToggle";
import { ConnectionsArt } from "./ConnectionsArt";

const PREVIEWS = [
  {
    icon: Search,
    title: "Find Students",
    text: "Discover classmates and study partners.",
  },
  {
    icon: Users,
    title: "Study Groups",
    text: "Create groups and share academic resources.",
  },
  {
    icon: Globe,
    title: "Campus Community",
    text: "Connect across branches and semesters.",
  },
];

function ComingSoon({ onDeep = false }: { onDeep?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${
        onDeep ? "border-white/15 bg-white/10 text-on-deep" : "border-line-strong text-ink-soft"
      }`}
    >
      <span className="size-1.5 rounded-full bg-accent" aria-hidden />
      Coming Soon
    </span>
  );
}

export function CampusConnectView() {
  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <header data-island-space className="sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
          <Logo compact />
          <ThemeToggle />
        </div>
        <SectionNav />
      </header>

      <motion.main
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 pb-10 pt-6 sm:px-6 sm:pt-8 lg:px-8"
      >
        <motion.section
          variants={fadeUpItem}
          className="relative isolate grid items-center gap-8 overflow-hidden rounded-3xl bg-deep p-6 text-on-deep shadow-lift sm:p-10 md:grid-cols-2"
        >
          <div aria-hidden className="absolute inset-0 -z-10 bg-blueprint opacity-70" />
          <div>
            <ComingSoon onDeep />
            <h1 className="mt-4 text-[2rem] font-bold leading-tight tracking-[-0.03em] sm:text-[2.6rem]">
              Campus Connect
            </h1>
            <p className="mt-3 text-base leading-relaxed text-on-deep-soft sm:text-lg">
              Meet your campus. Find your people. Learn together.
            </p>
            <p className="mt-4 text-[13px] leading-relaxed text-on-deep-soft">
              A planned space for NIE students to meet. Nothing here is live yet: there are no
              profiles, connections or messages.
            </p>
          </div>
          <ConnectionsArt />
        </motion.section>

        <ul className="grid gap-4 md:grid-cols-3">
          {PREVIEWS.map(({ icon: Icon, title, text }) => (
            <motion.li
              key={title}
              variants={fadeUpItem}
              className="rounded-2xl border border-line bg-surface p-5 shadow-card"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-accent-soft text-brand">
                <Icon className="size-5" aria-hidden />
              </span>
              <h2 className="mt-4 text-lg font-bold tracking-[-0.02em] text-ink-strong">{title}</h2>
              <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{text}</p>
              <div className="mt-4">
                <ComingSoon />
              </div>
            </motion.li>
          ))}
        </ul>
      </motion.main>
    </div>
  );
}
