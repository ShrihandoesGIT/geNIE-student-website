"use client";

import Link from "next/link";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { Wordmark } from "@/components/brand/Logo";

const LINKS = [
  { id: "about", label: "About" },
  { id: "features", label: "Features" },
  { id: "campus", label: "Campus Connect" },
  { id: "creators", label: "Creators" },
];

/** Fixed bar that the opening wordmark flies into. `intro` runs from 0 to 1. */
export function LandingNav({ intro }: { intro: MotionValue<number> }) {
  const brandOpacity = useTransform(intro, [0.37, 0.43], [0, 1]);
  const barOpacity = useTransform(intro, [0.35, 0.5], [0, 1]);

  return (
    <header className="fixed inset-x-0 top-0 z-30">
      <motion.div
        aria-hidden
        style={{ opacity: barOpacity }}
        className="absolute inset-0 border-b border-(--forest)/15 bg-(--cream)/90 backdrop-blur-lg"
      />
      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-4">
        <motion.a href="#home" style={{ opacity: brandOpacity }} className="rounded-md focus-visible:!opacity-100">
          <span className="sr-only">GeNIE, back to top</span>
          <span id="landing-brand" className="block">
            <Wordmark
              className="translate-x-[0.17em] text-[24px]"
              leadClassName="text-(--paprika)"
              restClassName="text-(--paprika)"
              dot
            />
          </span>
        </motion.a>
        <motion.span
          data-added
          style={{ opacity: brandOpacity }}
          className="hidden text-[10px] font-semibold uppercase tracking-[0.18em] xl:block"
        >
          By Shrihan Reddy &amp; Aditi Singh
        </motion.span>
        </div>

        <div className="flex items-center gap-5">
          <nav aria-label="Landing sections" className="hidden items-center gap-5 lg:flex">
            {LINKS.map(({ id, label }) => (
              <a key={id} href={`#${id}`} className="text-[13px] font-semibold hover:text-(--paprika)">
                {label}
              </a>
            ))}
          </nav>
          <Link
            href="/login"
            className="rounded-full bg-(--paprika) px-4 py-2 text-[13px] font-bold text-(--ivory) transition hover:bg-(--forest)"
          >
            Enter GeNIE
          </Link>
        </div>
      </div>

    </header>
  );
}
