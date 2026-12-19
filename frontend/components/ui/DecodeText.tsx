"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#%&*+—/";

interface DecodeTextProps {
  text: string;
  as?: "h1" | "h2" | "p" | "span";
  className?: string;
  durationMs?: number;
}

/**
 * Subtle character reveal for selected headings. The text settles quickly,
 * keeps its final readable form for screen readers, and is skipped when
 * reduced motion is requested.
 */
export function DecodeText({ text, as = "span", className = "", durationMs = 720 }: DecodeTextProps) {
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (reduce) {
      setDisplay(text);
      return;
    }
    let raf = 0;
    let last = 0;
    const start = performance.now();
    const total = text.length;

    const tick = (now: number) => {
      if (now - last >= 36) {
        last = now;
        const progress = Math.min(1, (now - start) / durationMs);
        const revealed = Math.floor(progress * total);
        let next = "";
        for (let i = 0; i < total; i++) {
          const char = text[i];
          if (char === " ") {
            next += " ";
          } else if (i < revealed) {
            next += char;
          } else {
            next += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          }
        }
        setDisplay(next);
      }
      if (now - start < durationMs) {
        raf = requestAnimationFrame(tick);
      } else {
        setDisplay(text);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, reduce, durationMs]);

  const Tag = as;

  return (
    <Tag className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {/* One box per word, so a line never breaks in the middle of a word. */}
        {display.split(" ").map((word, index) => (
          <span key={index}>
            {index > 0 ? " " : null}
            <span className="inline-block whitespace-nowrap">
              {word.split("").map((char, at) => (
                <span key={at} className="inline-block">
                  {char}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </Tag>
  );
}
