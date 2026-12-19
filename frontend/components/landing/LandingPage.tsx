"use client";

import { useEffect, useState } from "react";
import { useMotionValue, useReducedMotion } from "framer-motion";
import { CinematicIntro, StaticIntro } from "./IntroSequence";
import { LandingNav } from "./LandingNav";
import { Campus, Creators, Features, FinalCall } from "./Sections";
import styles from "./landing.module.css";

export function LandingPage() {
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  /** Progress through the opening. 1 means the navigation is fully shown. */
  const intro = useMotionValue(1);

  useEffect(() => {
    setMounted(true);
  }, []);

  // The opening grows taller once mounted, so a link to a section (/#creators) has to be
  // followed again afterwards, or it lands short.
  useEffect(() => {
    if (!mounted) return;
    // Read the address a moment later: on an in-app link it is updated after this renders.
    const timer = window.setTimeout(() => {
      const id = window.location.hash.slice(1);
      if (id) document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
    }, 150);
    return () => window.clearTimeout(timer);
  }, [mounted]);

  return (
    <div className={styles.root}>
      <LandingNav intro={intro} />
      <main>
        {mounted && !reduce ? <CinematicIntro intro={intro} /> : <StaticIntro />}
        <Features />
        <Campus />
        <Creators />
        <FinalCall />
      </main>
    </div>
  );
}
