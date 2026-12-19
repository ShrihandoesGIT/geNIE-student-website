import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Wordmark } from "@/components/brand/Logo";
import { GitHubMark, LinkedInMark } from "@/components/creators/BrandMarks";
import { BookSketch, SprigSketch } from "@/components/landing/HeroDoodles";
import styles from "@/components/landing/landing.module.css";
import type { Creator } from "@/lib/creators";

const EYEBROW = "text-[11px] font-bold uppercase tracking-[0.3em]";

export function CreatorProfile({
  creator,
  index,
  other,
}: {
  creator: Creator;
  index: number;
  other: Creator;
}) {
  const name = `${creator.firstName} ${creator.lastName}`;
  /** A one-line introduction is set large; a longer one is set for reading. */
  const brief = (creator.intro?.length ?? 0) <= 80;
  /** Each profile gets its own doodle. */
  const second = index % 2 === 1;
  const links = [
    { label: "LinkedIn", href: creator.linkedin, Mark: LinkedInMark },
    { label: "GitHub", href: creator.github, Mark: GitHubMark },
  ];

  return (
    // -mb-20 runs the page colour under the spacer the feedback button adds below every page.
    <div className={`${styles.root} -mb-20 flex min-h-dvh flex-col`}>
      <header data-island-space>
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-5">
          <Link href="/" aria-label="GeNIE home">
            <Wordmark
              className="text-3xl"
              leadClassName="text-(--paprika)"
              restClassName="text-(--paprika)"
              dot
            />
          </Link>
          <Link
            href="/#creators"
            className="inline-flex items-center gap-2 rounded-full border border-(--forest) px-4 py-2 text-[13px] font-bold transition hover:bg-(--ivory)"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Back to GeNIE
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 pb-24 pt-2 sm:pt-6 md:justify-center">
        <div className="grid gap-8 rounded-3xl bg-(--cream) p-6 sm:p-10 md:grid-cols-[1fr_1.1fr] md:items-center md:gap-12">
          <div>
            <p className={EYEBROW}>
              Creator 0{index + 1} · GeNIE
            </p>
            <h1 className="mt-4 font-serif text-[18vw] font-medium leading-[0.96] tracking-[-0.03em] sm:text-8xl md:text-[min(10vw,7.5rem)]">
              {creator.firstName} <br />
              <em className="text-(--paprika)">{creator.lastName}</em>
            </h1>
          </div>

          <div>
            <section aria-labelledby="intro-title" className="border-t border-(--forest)/25 pt-5">
              <h2 id="intro-title" className={EYEBROW}>
                Introduction
              </h2>
              <p
                className={`mt-4 border-l-2 border-(--paprika) pl-4 font-serif ${
                  brief
                    ? "text-[6.4vw] italic leading-snug text-(--paprika) sm:text-4xl"
                    : "text-lg leading-[1.75] sm:text-xl sm:leading-[1.7]"
                }`}
              >
                {creator.intro ?? "An introduction is on its way."}
              </p>
            </section>

            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {links.map(({ label, href, Mark }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 rounded-2xl bg-(--ivory) px-5 py-4 text-base font-bold transition hover:bg-(--paprika) hover:text-(--ivory)"
                  >
                    <Mark />
                    {label}
                    <span className="sr-only">: {name}, opens in a new tab</span>
                    <ArrowUpRight
                      className="ml-auto size-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between gap-6">
          <div aria-hidden className="relative h-20 w-24 shrink-0 text-(--forest)/70">
            {second ? (
              <SprigSketch className="left-2 top-0 w-14 rotate-6" />
            ) : (
              <BookSketch className="left-0 top-2 w-24 -rotate-6" />
            )}
          </div>
          <Link href={`/creators/${other.slug}`} className="group text-right">
            <span className={`block ${EYEBROW}`}>Also behind GeNIE</span>
            <span className="mt-2 inline-flex items-center gap-3 font-serif text-3xl sm:text-5xl">
              {other.firstName} {other.lastName}
              <ArrowRight
                className="size-6 transition-transform group-hover:translate-x-1"
                aria-hidden
              />
            </span>
          </Link>
        </div>
      </main>
    </div>
  );
}
