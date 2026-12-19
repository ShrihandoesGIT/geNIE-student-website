"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Sharpens content into place as it scrolls into view. Content is visible by default
 * and only hidden once script has confirmed it is still below the screen, so nothing
 * is lost if script fails or motion is reduced.
 */
export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (node.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    setHidden(true);
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Also reveal anything a jump link has already carried past.
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          setHidden(false);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-[opacity,translate,filter] duration-700 ease-out ${
        hidden ? "translate-y-10 opacity-0 blur-md" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
