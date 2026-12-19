"use client";

import { useEffect, useState } from "react";

export const LANDING_SECTIONS = [
  { id: "home", label: "Top" },
  { id: "about", label: "About" },
  { id: "features", label: "Features" },
  { id: "campus", label: "Campus" },
  { id: "creators", label: "Creators" },
];

/** The landing section whose start has most recently passed the upper part of the screen. */
export function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState("home");
  useEffect(() => {
    if (!enabled) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = "home";
      for (const { id } of LANDING_SECTIONS) {
        const node = document.getElementById(id);
        if (node && node.getBoundingClientRect().top <= window.innerHeight * 0.4) current = id;
      }
      setActive(current);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [enabled]);
  return active;
}
