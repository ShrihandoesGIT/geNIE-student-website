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
