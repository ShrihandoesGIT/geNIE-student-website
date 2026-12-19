/** Hand-drawn line art for the hero. Decorative only, so hidden from screen readers. */

function Sketch({
  viewBox,
  className,
  children,
}: {
  viewBox: string;
  className: string;
  children: React.ReactNode;
}) {
  return (
    <svg
      aria-hidden
      viewBox={viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`absolute ${className}`}
    >
      {children}
    </svg>
  );
}

/** The wave-roofed campus building, as a quick architect's sketch. */
export function RoofSketch({ className }: { className: string }) {
  return (
    <Sketch viewBox="0 0 220 84" className={className}>
      <path d="M8 46C38 33 66 8 96 9c28 0 40 22 66 30 14 4 28 2 46 6" />
      <path d="M12 49c30-11 56-35 84-35" opacity=".5" />
      <path d="M34 36v18M64 19l1 35M97 10v44M130 24l-1 30M166 40v14M194 43v11" />
      <path d="M28 54c54-2 114 1 176-1M32 55l-1 22M191 54l1 23M100 55v22" />
      <path d="M44 61h12v10H44zM68 61h12v10H68zM112 61h12v10h-12zM137 60h12v11h-12zM162 61h12v10h-12z" />
      <path d="M4 78c62-3 148 2 212-1" />
      <path className="text-(--paprika)" stroke="currentColor" d="M86 82c16-2 34-1 50-2" />
    </Sketch>
  );
}

/** An open notebook with a pencil resting across it. */
export function BookSketch({ className }: { className: string }) {
  return (
    <Sketch viewBox="0 0 120 80" className={className}>
      <path d="M60 24C47 14 28 14 11 19l2 47c17-5 34-4 47 5 13-9 30-10 46-6l2-46c-17-5-35-5-48 5v47" />
      <path d="M22 30c10-2 19-1 28 3M22 40c10-2 19-1 28 3M22 50c8-1 15 0 22 2M70 33c9-4 18-5 28-3M70 43c9-4 18-5 28-3" opacity=".6" />
      <g className="text-(--paprika)">
        <path stroke="currentColor" d="M68 68l36-52 8 5-36 52-10 6z" />
        <path stroke="currentColor" d="M99 23l8 5M68 68l8 5" />
      </g>
    </Sketch>
  );
}

/** A leafy sprig, after the trees along the campus road. */
export function SprigSketch({ className }: { className: string }) {
  return (
    <Sketch viewBox="0 0 80 100" className={className}>
      <path d="M36 96C38 70 42 44 56 8" />
      <path d="M41 70C24 70 14 60 12 48c16 1 27 8 29 22ZM45 52c-14-3-22-13-21-26 13 4 21 13 21 26ZM43 64c3-13 13-20 27-20-3 14-13 21-27 20ZM50 38c1-12 9-19 21-21-1 13-9 20-21 21ZM56 8c-8 4-10 12-7 19 8-4 10-11 7-19Z" />
      <path d="M41 70L22 55M45 52L31 35M43 64l18-14" opacity=".5" />
    </Sketch>
  );
}
