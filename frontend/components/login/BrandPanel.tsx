import Link from "next/link";
import { CircleCheck, ShieldCheck, Target } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/navigation/ThemeToggle";
import { DecodeText } from "@/components/ui/DecodeText";
import { RevealMask } from "@/components/ui/RevealMask";
import { TiltCard } from "@/components/ui/TiltCard";

const HIGHLIGHTS = [
  {
    index: "01",
    icon: Target,
    title: "Subject-wise clarity",
    text: "Every subject, its percentage and where it stands.",
  },
  {
    index: "02",
    icon: CircleCheck,
    title: "85% or 75% target",
    text: "Switch targets and see every number update at once.",
  },
  {
    index: "03",
    icon: ShieldCheck,
    title: "Safe bunks, worked out",
    text: "See how many classes you can skip, or must attend.",
  },
];

const PREVIEW_CIRCUMFERENCE = 2 * Math.PI * 34;

export function BrandPanel() {
  return (
    <aside className="relative isolate flex flex-col justify-between overflow-hidden rounded-3xl bg-deep p-6 text-on-deep sm:p-10 lg:p-12">
      <div aria-hidden className="absolute inset-0 -z-10 bg-blueprint opacity-70" />
      <div
        aria-hidden
        className="absolute -right-24 -top-24 -z-10 size-80 rounded-full border border-on-deep/10"
      />
      <div
        aria-hidden
        className="absolute -right-10 -top-10 -z-10 size-48 rounded-full border border-accent/30"
      />

      <div className="flex items-center justify-between gap-4">
        <Link href="/" title="GeNIE home" className="rounded-lg">
          <Logo tone="onDeep" />
        </Link>
        <ThemeToggle tone="onDeep" />
      </div>

      <div className="mt-10 max-w-lg lg:mt-0">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-on-deep backdrop-blur">
          <span className="size-1.5 rounded-full bg-accent" aria-hidden />
          Built for NIE engineering students
        </span>

        <DecodeText
          as="h1"
          text="Know where you stand."
          className="mt-5 block text-[2.5rem] font-bold leading-[1.03] tracking-[-0.035em] text-on-deep sm:text-5xl lg:text-[3.7rem]"
        />
        <p className="mt-4 max-w-md text-base leading-relaxed text-on-deep-soft sm:text-lg">
          Your attendance. Your control. No surprises.
        </p>

        <ul className="mt-8 hidden gap-4 border-t border-white/10 pt-7 sm:grid lg:mt-9">
          {HIGHLIGHTS.map(({ index, icon: Icon, title, text }) => (
            <li key={index} className="flex items-start gap-3.5">
              <span className="mt-0.5 font-mono text-[11px] font-semibold tracking-[0.1em] text-accent">
                {index}
              </span>
              <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-white/12 bg-white/10 text-on-deep">
                <Icon className="size-[17px]" aria-hidden />
              </span>
              <div>
                <p className="text-sm font-semibold text-on-deep">{title}</p>
                <p className="mt-0.5 text-[13px] leading-relaxed text-on-deep-soft">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <RevealMask className="mt-10 hidden max-w-md lg:block" delay={0.15}>
        <TiltCard>
          <div
            aria-hidden
            className="rounded-2xl border border-white/12 bg-deep-2 p-5 shadow-[0_26px_60px_-30px_rgba(0,0,0,0.65)]"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-on-deep-soft">
                Preview
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-2.5 py-1 text-[10.5px] font-semibold text-on-deep">
                <span className="size-1.5 rounded-full bg-accent" />
                85% target
              </span>
            </div>

            <div className="mt-4 flex items-center gap-5">
              <div className="relative size-[92px] shrink-0">
                <svg viewBox="0 0 92 92" className="-rotate-90" aria-hidden>
                  <circle cx="46" cy="46" r="34" fill="none" strokeWidth="9" className="stroke-white/12" />
                  <circle
                    cx="46"
                    cy="46"
                    r="34"
                    fill="none"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={PREVIEW_CIRCUMFERENCE}
                    strokeDashoffset={PREVIEW_CIRCUMFERENCE * 0.25}
                    className="stroke-ice"
                  />
                  <circle cx="79" cy="46" r="2.4" fill="var(--accent)" />
                </svg>
                <span className="absolute inset-0 grid place-items-center text-xl font-bold tracking-[-0.03em] text-on-deep">
                  %
                </span>
              </div>
              <div className="min-w-0 flex-1 space-y-2.5">
                <div>
                  <div className="flex items-center justify-between text-[11px] text-on-deep-soft">
                    <span>Your subject</span>
                    <span className="tabular-nums text-on-deep">—</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-white/10">
                    <div className="h-full w-[86%] rounded-full bg-ice" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between text-[11px] text-on-deep-soft">
                    <span>Your lab</span>
                    <span className="tabular-nums text-on-deep">—</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-white/10">
                    <div className="h-full w-[78%] rounded-full bg-accent" />
                  </div>
                </div>
              </div>
            </div>

            <p className="mt-4 text-[11px] leading-relaxed text-on-deep-soft">
              Your dashboard lists the subjects and numbers from your own Contineo records.
            </p>
          </div>
        </TiltCard>
      </RevealMask>

      <p className="mt-8 hidden text-xs text-on-deep-soft/80 lg:block">
        Unofficial student utility. Always confirm on the official Contineo portal.
      </p>
    </aside>
  );
}
