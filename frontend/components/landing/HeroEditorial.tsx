"use client";

import { motion, type MotionStyle } from "framer-motion";
import { BookSketch, RoofSketch, SprigSketch } from "./HeroDoodles";
import { ACADEMIC_BLOCK, DUSK_BUILDING, SkylineCutout } from "./SkylineCutout";

const META = "text-[10px] font-semibold uppercase tracking-[0.22em] sm:text-[11px]";
const HIDE_WHEN_SHORT = "[@media(max-height:520px)]:hidden";

/**
 * The editorial layer around the opening wordmark: headline, sketches, photographs and folio.
 * It is absolutely positioned, so it never moves the elements the scroll transition
 * animates. It only fades, using values that transition already produces.
 */
export function HeroEditorial({
  headlineStyle,
  photoStyle,
}: {
  headlineStyle?: MotionStyle;
  photoStyle?: MotionStyle;
}) {
  return (
    <div data-added className="pointer-events-none absolute inset-0">
      <motion.div style={headlineStyle} className="absolute inset-0">
        <p
          className={`absolute inset-x-0 top-[max(92px,13svh)] mx-auto max-w-[11em] px-4 text-center font-serif text-[9.5vw] font-medium leading-[1.08] tracking-[-0.02em] sm:max-w-none sm:text-[5vw] lg:top-[max(76px,12svh)] lg:text-[min(3.3vw,5.4svh)] ${HIDE_WHEN_SHORT}`}
        >
          A new way to{" "}
          <span className="relative inline-block">
            <em className="text-(--paprika)">experience</em>
            {/* A single hand-drawn stroke under the one italic word. */}
            <svg
              aria-hidden
              viewBox="0 0 200 14"
              preserveAspectRatio="none"
              className="absolute -bottom-[0.12em] left-0 h-[0.22em] w-full text-(--terracotta)"
            >
              <path
                d="M3 10C44 4 104 2 197 6M38 12c34-4 72-5 112-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </span>{" "}
          your <span className="text-(--paprika)">campus.</span>
        </p>
        <div className={`text-(--forest)/70 ${HIDE_WHEN_SHORT}`}>
          <BookSketch className="left-8 top-[17svh] hidden w-[min(8vw,120px)] -rotate-6 lg:block" />
          <SprigSketch className="right-10 top-[15svh] hidden w-[min(5.5vw,84px)] rotate-6 lg:block" />
          <SprigSketch className="left-3 top-[calc(50%-160px)] w-9 -rotate-12 sm:left-10 sm:w-14 lg:hidden" />
          <BookSketch className="right-3 top-[calc(50%-148px)] w-12 rotate-6 sm:right-10 sm:w-20 lg:hidden" />
          <RoofSketch className="left-1/2 top-[calc(50%+222px)] hidden w-[min(17vw,240px)] -translate-x-1/2 lg:[@media(min-height:760px)]:block" />
        </div>
        <p
          className={`absolute inset-x-0 bottom-1.5 text-center ${META} ${HIDE_WHEN_SHORT}`}
        >
          NIE Campus, Mysore, India
        </p>
      </motion.div>

      {/* The editorial text only fades in place, so it never drifts into the navigation. */}
      <motion.div style={headlineStyle} className="absolute inset-0">
        <p className={`absolute left-4 top-[66px] sm:left-6 sm:top-[76px] ${META}`}>01 / 03</p>
        <p className={`absolute right-4 top-[66px] sm:right-6 sm:top-[76px] ${META}`}>
          Learn · Connect · Grow
        </p>
      </motion.div>

      {/*
        The two buildings as cut-outs, never touching. Phones stagger them (dusk higher,
        daylight lower); wider screens stand them on one baseline at either side.
      */}
      <motion.div style={photoStyle} className={`absolute inset-0 ${HIDE_WHEN_SHORT}`}>
        <figure className="absolute bottom-[calc(84px+min(22.5vw,11svh))] left-2 w-[min(50vw,24.5svh)] border-b border-(--forest)/35 sm:bottom-[92px] sm:left-3 sm:w-[44vw] lg:bottom-10 lg:left-2 lg:w-[min(30vw,48svh)]">
          <SkylineCutout
            {...DUSK_BUILDING}
            alt="Illuminated glass campus building at dusk"
            sizes="(min-width: 1024px) 38vw, (min-width: 640px) 55vw, 65vw"
          />
        </figure>
        <figure className="absolute bottom-[84px] right-2 w-[min(60vw,29svh)] border-b border-(--forest)/35 sm:bottom-[92px] sm:right-3 sm:w-[51vw] lg:bottom-10 lg:right-2 lg:w-[min(39vw,60svh)]">
          <SkylineCutout
            {...ACADEMIC_BLOCK}
            alt="NIE academic building in daylight"
            sizes="(min-width: 1024px) 46vw, (min-width: 640px) 59vw, 70vw"
            preload
          />
        </figure>
      </motion.div>
    </div>
  );
}
