interface LogoProps {
  /** Header size. On phones the byline stacks onto two lines and the mark is hidden. */
  compact?: boolean;
  /** "onDeep" sits on deep blue panels. */
  tone?: "default" | "onDeep";
  className?: string;
}

/** The "GeNIE" lettering on its own. Size it with a font-size class. */
export function Wordmark({
  className = "",
  leadClassName = "",
  restClassName = "",
  sparkClassName = "fill-transparent",
  dot = false,
}: {
  className?: string;
  leadClassName?: string;
  restClassName?: string;
  sparkClassName?: string;
  /** Trailing full stop, used by the landing page. */
  dot?: boolean;
}) {
  return (
    <span aria-hidden className={`flex items-start leading-none tracking-[-0.045em] ${className}`}>
      <span className={`font-semibold ${leadClassName}`}>Ge</span>
      <span className={`font-extrabold ${restClassName}`}>NIE</span>
      {dot ? <span className={`font-extrabold ${leadClassName}`}>.</span> : null}
      {/* Kept transparent: it holds spacing that the landing transition is measured from. */}
      <svg viewBox="0 0 12 12" className={`ml-[0.08em] size-[0.34em] shrink-0 ${sparkClassName}`}>
        <path d="M6 0c.5 3.4 2.600 5.500 6 6-3.400.5-5.500 2.600-6 6-.5-3.400-2.600-5.500-6-6 3.400-.5 5.500-2.600 6-6Z" />
      </svg>
    </span>
  );
}

/** The GeNIE lockup: wordmark with the makers' byline directly underneath. */
export function Logo({ compact = false, tone = "default", className = "" }: LogoProps) {
  const onDeep = tone === "onDeep";

  return (
    <span
      role="img"
      aria-label="GeNIE, by Aditi Singh and Shrihan Reddy"
      className={`inline-flex shrink-0 flex-col items-start ${className}`}
    >
      <Wordmark
        className={compact ? "text-[22px]" : "text-[34px] sm:text-[40px]"}
        leadClassName={onDeep ? "text-[#d77a55]" : "text-accent"}
        restClassName={onDeep ? "text-[#d77a55]" : "text-accent"}
      />
      <span
        aria-hidden
        className={`font-semibold uppercase leading-[1.35] ${
          compact
            ? "mt-0.5 text-[7.5px] tracking-[0.12em] sm:text-[8.5px] sm:tracking-[0.16em]"
            : "mt-1.5 text-[9.5px] tracking-[0.14em] sm:text-[11px] sm:tracking-[0.18em]"
        } ${onDeep ? "text-on-deep-soft" : "text-ink-soft"}`}
      >
        <span className={compact ? "block sm:inline" : ""}>By Aditi Singh </span>
        <span className={compact ? "block sm:inline" : ""}>&amp; Shrihan Reddy</span>
      </span>
    </span>
  );
}
