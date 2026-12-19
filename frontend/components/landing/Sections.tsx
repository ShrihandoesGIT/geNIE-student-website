"use client";

import { Fragment, useRef } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, BookOpen, Sparkles, Users } from "lucide-react";
import { Wordmark } from "@/components/brand/Logo";
import { GitHubMark, LinkedInMark } from "@/components/creators/BrandMarks";
import { CREATORS } from "@/lib/creators";
import { Reveal } from "./Reveal";
import styles from "./landing.module.css";

/** A link means the feature works in the app today. Everything else is coming soon. */
const FEATURES = [
  {
    title: "Attendance",
    points: [
      "Live attendance information",
      "Semester-specific subjects",
      "Attendance percentage",
      "Classes attended and conducted",
      "Safe bunks",
      "Classes needed to reach your target",
      "Subject-wise breakdown",
    ],
    href: "/login",
    action: "Sign in to view",
  },
  {
    title: "Academic Performance",
    points: ["SGPA calculator: coming soon", "CGPA calculator: coming soon"],
  },
  {
    title: "Campus Connect",
    points: ["Student discovery", "Study partners", "Student communities", "Study groups"],
  },
  { title: "Timetable", points: ["Class schedules", "Daily academic planning"] },
  { title: "Student Resources", points: ["Academic resources", "Shared learning materials"] },
];

const EYEBROW = "text-[11px] font-bold uppercase tracking-[0.3em]";
const TITLE =
  "font-serif text-[11vw] font-medium leading-[1.04] tracking-[-0.025em] sm:text-[7.5vw] lg:text-[5rem]";

export function Features() {
  return (
    <section
      id="features"
      aria-labelledby="features-title"
      className="relative bg-(--cream) px-5 py-28"
    >
      <div className="mx-auto max-w-6xl">
      <Reveal>
        <p className={EYEBROW}>Explore the platform</p>
        <h2 id="features-title" className={`mt-4 ${TITLE}`}>
          Explore GeNIE,
          <br />
          <em className="text-(--paprika)">here and next.</em>
        </h2>
      </Reveal>

      {/* Each card pins a little lower than the last, so they stack as you scroll. */}
      <ul className="mt-16 space-y-6">
        {FEATURES.map((feature, index) => {
          const live = Boolean(feature.href);
          return (
            <li key={feature.title} className="sticky" style={{ top: `${76 + index * 12}px` }}>
              <article
                className={`grid gap-5 rounded-[2rem] border p-6 shadow-[0_-20px_40px_-30px_rgb(32_56_46/0.6)] sm:p-10 md:min-h-[300px] md:grid-cols-[auto_1fr_auto] md:items-center md:gap-12 ${
                  live ? "border-(--sage) bg-(--ivory)" : "border-(--sage)/50 bg-[#f6f1e4]"
                }`}
              >
                <span
                  aria-hidden
                  className="font-serif text-5xl italic text-(--sage) md:text-8xl"
                >
                  0{index + 1}
                </span>
                <div>
                  <h3 className="font-serif text-2xl font-medium tracking-[-0.02em] sm:text-4xl">
                    {feature.title}
                  </h3>
                  <ul className="mt-4 space-y-1 text-[14px] sm:text-[15px]">
                    {feature.points.map((point) => (
                      <li key={point} className="flex items-center gap-3">
                        <span
                          aria-hidden
                          className={`h-px w-4 shrink-0 ${live ? "bg-(--paprika)" : "bg-(--sage)"}`}
                        />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-wrap items-center gap-4 md:flex-col md:items-end">
                  <span
                    className={`rounded-full px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.2em] ${
                      live
                        ? "bg-(--forest) text-(--ivory)"
                        : "bg-(--lavender) text-(--forest)"
                    }`}
                  >
                    {live ? "Available" : "Coming soon"}
                  </span>
                  {feature.href ? (
                    <Link
                      href={feature.href}
                      className="group inline-flex items-center gap-2 text-sm font-bold"
                    >
                      {feature.action}
                      <ArrowRight
                        className="size-4 transition-transform group-hover:translate-x-1"
                        aria-hidden
                      />
                    </Link>
                  ) : null}
                </div>
              </article>
            </li>
          );
        })}
      </ul>
      </div>
    </section>
  );
}

const CIRCLES = [
  {
    icon: Users,
    title: "Find Students",
    text: "Discover people across branches and semesters.",
  },
  {
    icon: BookOpen,
    title: "Study Groups",
    text: "Find partners and learn together.",
  },
  {
    icon: Sparkles,
    title: "Campus Community",
    text: "Gather around what you care about.",
  },
];

export function Campus() {
  return (
    <section
      id="campus"
      aria-labelledby="campus-title"
      className="relative overflow-hidden bg-(--sage) px-5 py-32"
    >
      <div className="relative mx-auto max-w-6xl text-center">
        <Reveal>
          <span className="inline-block rounded-full bg-(--ivory) px-5 py-2 text-xs font-extrabold uppercase tracking-[0.3em] text-(--forest)">
            Coming soon
          </span>
          <p className="mt-8 text-[11px] font-bold uppercase tracking-[0.3em]">
            Campus Connect
          </p>
          <h2 id="campus-title" className={`mt-3 ${TITLE}`}>
            Your people.
            <br />
            <em>Your campus.</em>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed">
            Meet students, discover communities and make your campus experience bigger.
          </p>
        </Reveal>

        <ul className="mt-16 grid gap-5 text-left md:grid-cols-3">
          {CIRCLES.map(({ icon: Icon, title, text }, index) => (
            <li key={title}>
              <Reveal delay={index * 120}>
                <div
                  className={`h-full rounded-2xl bg-(--ivory) p-7`}
                >
                  <Icon className="size-7 text-(--paprika)" aria-hidden />
                  <h3 className="mt-6 font-serif text-2xl font-medium">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed">{text}</p>
                  <p className="mt-5 text-[10.5px] font-bold uppercase tracking-[0.2em] text-(--paprika)">
                    Coming soon
                  </p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>

        <Link
          href="/campus-connect"
          className="mt-20 inline-flex items-center gap-2 rounded-full border border-(--forest) px-5 py-2.5 text-sm font-bold transition hover:bg-(--ivory)"
        >
          See the Campus Connect preview
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </section>
  );
}

export function Creators() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const left = useTransform(scrollYProgress, [0, 1], ["-4%", "4%"]);
  const right = useTransform(scrollYProgress, [0, 1], ["4%", "-4%"]);
  const name = "font-serif text-[17vw] font-medium leading-[0.96] tracking-[-0.03em] md:text-[min(12vw,9.5rem)]";

  return (
    <section
      ref={ref}
      id="creators"
      aria-labelledby="creators-title"
      className="bg-(--cream) px-5 py-32"
    >
      <div className="mx-auto max-w-6xl">
      <h2 id="creators-title" className={EYEBROW}>
        The people behind GeNIE
      </h2>
      <ul className="mt-12 space-y-14">
        {CREATORS.map((creator, index) => {
          const second = index % 2 === 1;
          return (
            <Fragment key={creator.slug}>
              {index > 0 ? <li aria-hidden className="h-px bg-(--sage)" /> : null}
              <li className="grid gap-6 md:grid-cols-[min(43vw,34rem)_minmax(0,1fr)] md:items-center md:gap-8 lg:gap-14">
                {/* Only the name drifts with the scroll, so the text beside it stays still. */}
                <motion.div style={reduce ? undefined : { x: second ? right : left }}>
                  <Link href={`/creators/${creator.slug}`} className="inline-block">
                    <span className={`block ${name}`}>
                      {creator.firstName} <br />
                      <em className="text-(--paprika)">{creator.lastName}</em>
                    </span>
                  </Link>
                </motion.div>
                <div>
                  {creator.intro ? (
                    <p className="max-w-2xl font-sans text-base leading-[1.75] md:text-lg md:leading-[1.75]">
                      {creator.intro}
                    </p>
                  ) : null}
                  <ul className="mt-6 flex gap-5 text-sm font-bold">
                    {[
                      { label: "LinkedIn", href: creator.linkedin, Mark: LinkedInMark },
                      { label: "GitHub", href: creator.github, Mark: GitHubMark },
                    ].map(({ label, href, Mark }) => (
                      <li key={label}>
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 underline-offset-4 hover:text-(--paprika) hover:underline"
                        >
                          <Mark className="size-4" />
                          {label}
                          <span className="sr-only">
                            : {creator.firstName} {creator.lastName}, opens in a new tab
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            </Fragment>
          );
        })}
      </ul>
      </div>
    </section>
  );
}

export function FinalCall() {
  return (
    <>
      <section
        aria-labelledby="start-title"
        className="relative overflow-hidden px-5 py-36 text-center"
      >
        <Reveal className="relative">
          <h2 id="start-title" className={`mx-auto max-w-4xl ${TITLE}`}>
            Your campus journey <em className="text-(--paprika)">starts here.</em>
          </h2>
          <Link
            href="/login"
            className="group mt-12 inline-flex items-center gap-3 rounded-full bg-(--paprika) px-8 py-4 text-base font-extrabold text-(--ivory) transition hover:bg-(--forest)"
          >
            Enter GeNIE
            <ArrowRight
              className="size-5 transition-transform group-hover:translate-x-1"
              aria-hidden
            />
          </Link>
        </Reveal>
      </section>

      <footer className="relative border-t border-(--forest)/20 px-5 py-12">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="sr-only">GeNIE</span>
            <Wordmark
              className="text-5xl"
              leadClassName="text-(--paprika)"
              restClassName="text-(--paprika)"
              dot
            />
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.2em]">
              By Aditi Singh &amp; Shrihan Reddy
            </p>
            <p className="mt-1 font-serif text-sm italic">Learn. Connect. Grow.</p>
          </div>
          <div className="text-[13px] leading-relaxed sm:text-right">
            <p>
              <Link href="/login" className="hover:text-(--paprika)">
                Sign in
              </Link>
              <span aria-hidden> · </span>
              <span>Calculators (coming soon)</span>
              <span aria-hidden> · </span>
              <Link href="/campus-connect" className="hover:text-(--paprika)">
                Campus Connect
              </Link>
            </p>
            <p className="mt-1">An unofficial student app, not endorsed by NIE.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
