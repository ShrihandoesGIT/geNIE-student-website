"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowDown } from "lucide-react";
import { Wordmark } from "@/components/brand/Logo";
import { HeroEditorial } from "./HeroEditorial";
import styles from "./landing.module.css";

const TAGLINE = "Your campus. Your possibilities.";
const ABOUT =
  "GeNIE brings your academic journey and campus experience together in one connected space.";
const BYLINE = "By Aditi Singh & Shrihan Reddy";

const clamp = (value: number) => Math.min(1, Math.max(0, value));
/** Progress through one part of the sequence, eased. */
const phase = (value: number, from: number, to: number) => {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};

function Aurora() {
  return (
    <>
      <div className={`${styles.blob} ${styles.washCream} -left-[20%] -top-[15%] size-[85vmax]`} />
      <div className={`${styles.blob} ${styles.washSage} -right-[25%] top-[25%] size-[70vmax]`} />
      <div className={`${styles.blob} ${styles.washIvory} bottom-[-35%] left-[15%] size-[60vmax]`} />
    </>
  );
}

const WORD_SIZE = "text-[27vw] sm:text-[24vw] xl:text-[19rem]";
const BYLINE_CLASS =
  "text-[11px] font-semibold uppercase tracking-[0.2em] text-(--forest) sm:text-sm sm:tracking-[0.34em]";
const HEADLINE_CLASS =
  "max-w-5xl font-serif text-[13vw] font-extrabold leading-[0.98] tracking-[-0.045em] sm:text-[9vw] lg:text-[6.5rem]";

const TAGLINE_CLASS =
  "mt-6 text-[12px] font-bold uppercase leading-7 tracking-[0.14em] text-(--forest) sm:text-base sm:leading-8 sm:tracking-[0.24em]";

function HeroWord() {
  return (
    <>
      <span className="sr-only">GeNIE</span>
      {/* The nudge centres the visible letters; it matches the navigation brand. */}
      <Wordmark
        className={`translate-x-[0.17em] ${WORD_SIZE}`}
        leadClassName="text-(--paprika)"
        restClassName="text-(--paprika)"
        dot
      />
    </>
  );
}

/** The same opening without pinning: for reduced motion, and before script runs. */
export function StaticIntro() {
  return (
    <>
      <section
        id="home"
        className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-5 text-center"
      >
        <div aria-hidden className="absolute inset-0">
          <Aurora />
        </div>
        <HeroEditorial />
        <h1 className="relative">
          <HeroWord />
        </h1>
        <p className={`relative mt-5 ${BYLINE_CLASS}`}>{BYLINE}</p>
        <p className={`relative ${TAGLINE_CLASS}`}>{TAGLINE}</p>
      </section>
      <section
        id="about"
        className="relative mx-auto flex min-h-[70svh] max-w-6xl flex-col justify-center px-5 py-24"
      >
        <h2 className={HEADLINE_CLASS}>{TAGLINE}</h2>
        <p className="mt-8 max-w-xl text-lg leading-relaxed text-(--forest) sm:text-2xl">{ABOUT}</p>
      </section>
    </>
  );
}

/** One headline word rising through a mask and sharpening. */
function Word({
  progress,
  index,
  children,
}: {
  progress: MotionValue<number>;
  index: number;
  children: string;
}) {
  const from = 0.26 + index * 0.04;
  const y = useTransform(progress, (v) => `${(1 - phase(v, from, from + 0.14)) * 110}%`);
  const filter = useTransform(progress, (v) => `blur(${(1 - phase(v, from, from + 0.16)) * 14}px)`);
  const opacity = useTransform(progress, (v) => phase(v, from, from + 0.07));
  return (
    <span className="mr-[0.24em] inline-block overflow-hidden pb-[0.08em] align-bottom">
      <motion.span
        style={{ y, filter, opacity }}
        className={`inline-block ${index > 1 ? "italic text-(--paprika)" : ""}`}
      >
        {children}
      </motion.span>
    </span>
  );
}

/**
 * The pinned opening. One scroll value drives everything: the byline drifts away, the
 * wordmark flies into the navigation bar, and the tagline returns as the About headline.
 */
export function CinematicIntro({ intro }: { intro: MotionValue<number> }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLHeadingElement>(null);
  /** How far, and how small, the wordmark travels to land on the navigation brand. */
  const flight = useRef({ x: 0, y: 0, scale: 0.1 });
  const [, setMeasured] = useState(0);
  const { scrollYProgress: p } = useScroll({ target: section, offset: ["start start", "end end"] });

  const measure = useCallback(() => {
    const node = word.current;
    const target = document.getElementById("landing-brand");
    if (!node || !target || !stage.current) return;
    const to = target.getBoundingClientRect();
    flight.current = {
      scale: to.width / node.offsetWidth,
      x: to.left + to.width / 2 - stage.current.clientWidth / 2,
      y: to.top + to.height / 2 - (node.offsetTop + node.offsetHeight / 2),
    };
    setMeasured((n) => n + 1);
  }, []);

  useLayoutEffect(() => {
    measure();
    intro.set(p.get());
  }, [measure, intro, p]);

  useEffect(() => {
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("resize", measure);
      intro.set(1);
    };
  }, [measure, intro]);

  useMotionValueEvent(p, "change", (v) => intro.set(v));

  const x = useTransform(p, (v) => flight.current.x * phase(v, 0.1, 0.4));
  const y = useTransform(p, (v) => flight.current.y * phase(v, 0.1, 0.4));
  const scale = useTransform(p, (v) => {
    const swell = 1 + 0.04 * phase(v, 0, 0.1);
    return swell + (flight.current.scale - swell) * phase(v, 0.1, 0.4);
  });
  const wordOpacity = useTransform(p, [0.37, 0.42], [1, 0]);
  const bylineY = useTransform(p, [0.02, 0.18], [0, 90]);
  const bylineOpacity = useTransform(p, [0.03, 0.16], [1, 0]);
  const tagY = useTransform(p, [0.04, 0.2], [0, -48]);
  const tagOpacity = useTransform(p, [0.05, 0.18], [1, 0]);
  const tagBlur = useTransform(p, (v) => `blur(${phase(v, 0.05, 0.18) * 10}px)`);
  const cueOpacity = useTransform(p, [0, 0.05], [1, 0]);
  const aboutOpacity = useTransform(p, [0.48, 0.62], [0, 1]);
  const aboutY = useTransform(p, [0.48, 0.64], [44, 0]);
  const aboutBlur = useTransform(p, (v) => `blur(${(1 - phase(v, 0.48, 0.64)) * 10}px)`);
  const lightY = useTransform(p, [0, 1], ["0%", "-18%"]);
  const ringScale = useTransform(p, [0, 0.7], [0.5, 2.4]);
  const ringOpacity = useTransform(p, [0.05, 0.3, 0.7], [0, 0.55, 0]);

  function followCursor(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    event.currentTarget.style.setProperty("--mx", `${event.clientX}px`);
    event.currentTarget.style.setProperty("--my", `${event.clientY}px`);
  }

  return (
    <section ref={section} id="home" className="relative h-[240svh] md:h-[280svh]">
      {/* Where "About" scrolls to: the point in the sequence where it has arrived. */}
      <span id="about" aria-hidden className="absolute left-0 top-[108svh] md:top-[140svh]" />

      <div ref={stage} onPointerMove={followCursor} className="sticky top-0 h-svh overflow-hidden">
        <motion.div aria-hidden style={{ y: lightY }} className="absolute inset-0">
          <Aurora />
        </motion.div>
        <div aria-hidden className={styles.glow} />
        <motion.div
          aria-hidden
          style={{ scale: ringScale, opacity: ringOpacity }}
          className="absolute left-1/2 top-1/2 -ml-[35vmin] -mt-[35vmin] size-[70vmin] rounded-full border border-(--ivory)"
        />

        <HeroEditorial
          headlineStyle={{ opacity: tagOpacity }}
          photoStyle={{ opacity: bylineOpacity }}
        />

        <div className="relative flex h-full flex-col items-center justify-center text-center">
          <motion.h1 ref={word} style={{ x, y, scale, opacity: wordOpacity }} className="w-max">
            <HeroWord />
          </motion.h1>
          <motion.p
            style={{ y: bylineY, opacity: bylineOpacity }}
            className={`mt-5 px-5 ${BYLINE_CLASS}`}
          >
            {BYLINE}
          </motion.p>
          <motion.p
            aria-hidden
            style={{ y: tagY, opacity: tagOpacity, filter: tagBlur }}
            className={`px-5 ${TAGLINE_CLASS}`}
          >
            {TAGLINE}
          </motion.p>
        </div>

        <div className="pointer-events-none absolute inset-0 mx-auto flex max-w-6xl flex-col justify-center px-5">
          <h2 className={HEADLINE_CLASS}>
            <span className="sr-only">{TAGLINE}</span>
            <span aria-hidden>
              {TAGLINE.split(" ").map((text, index) => (
                <Word key={index} progress={p} index={index}>
                  {text}
                </Word>
              ))}
            </span>
          </h2>
          <motion.p
            style={{ opacity: aboutOpacity, y: aboutY, filter: aboutBlur }}
            className="mt-8 max-w-xl text-lg leading-relaxed text-(--forest) sm:text-2xl"
          >
            {ABOUT}
          </motion.p>
        </div>

        <motion.div
          aria-hidden
          style={{ opacity: cueOpacity }}
          className="absolute inset-x-0 bottom-7 flex flex-col items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-(--forest)"
        >
          Scroll to explore
          <ArrowDown className="size-4 text-(--paprika) motion-safe:animate-bounce" />
        </motion.div>
      </div>
    </section>
  );
}
