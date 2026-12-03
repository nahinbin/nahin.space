"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { REDUCED_MOTION_QUERY } from "@/lib/motion";
import { focusWords, scrubWords } from "@/lib/reveal";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { about } from "@/data/about";
import { projects } from "@/data/projects";
import Clock from "./Clock";
import { ArrowUpRight } from "./Icons";

const H2 =
  "text-[clamp(2.5rem,7vw,5rem)] leading-[0.95] font-normal tracking-[-0.04em]";

/**
 * /about: the longer story, told with the site's one material. The title
 * focuses in on load; the opening paragraph comes into focus word by word as
 * you scroll; facts and path are hairline rows like the work list.
 */
export default function AboutPage() {
  const root = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const intro = useRef<HTMLParagraphElement>(null);
  const reduced = useMediaQuery(REDUCED_MOTION_QUERY);

  useEffect(() => {
    if (reduced !== false || !heading.current) return;
    let cancelled = false;
    const ctx = gsap.context(() => {}, root);

    document.fonts.ready.then(() => {
      if (cancelled) return;
      ctx.add(() => {
        focusWords(heading.current!, 0.2);
        gsap.from("[data-about-meta]", { autoAlpha: 0, duration: 0.8, delay: 0.6 });

        // Opening paragraph: the signature scrubbed focus, with resistance.
        if (intro.current) {
          scrubWords(intro.current, { start: "top 85%", end: "bottom 55%", scrub: 1.3 });
        }
        gsap.utils.toArray<HTMLElement>("[data-about-h2]").forEach((h) =>
          scrubWords(h, { start: "top 90%", end: "top 55%", scrub: 1.2 }),
        );

        gsap.from("[data-about-body]", {
          autoAlpha: 0,
          y: 20,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.12,
          scrollTrigger: { trigger: "[data-about-body]", start: "top 88%", once: true },
        });

        // Rows: dividers draw in, content settles, once, as they arrive.
        const rows = gsap.utils.toArray<HTMLElement>("[data-about-row]");
        gsap.set("[data-about-rule]", { scaleX: 0 });
        gsap.set("[data-about-cell]", { autoAlpha: 0, y: 12 });
        ScrollTrigger.batch(rows, {
          start: "top 92%",
          once: true,
          onEnter: (batch) => {
            gsap
              .timeline()
              .to(
                batch.map((r) => r.querySelector("[data-about-rule]")),
                { scaleX: 1, duration: 1.2, ease: "expo.out", stagger: 0.08 },
              )
              .to(
                batch.flatMap((r) => [...r.querySelectorAll("[data-about-cell]")]),
                { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.04 },
                0.1,
              );
          },
        });

        gsap.from("[data-about-next]", {
          autoAlpha: 0,
          y: 16,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-about-next]", start: "top 95%", once: true },
        });
      });
    });

    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, [reduced]);

  return (
    <article ref={root} aria-labelledby="about-title" className="pt-28 pb-28 md:pt-40 md:pb-44">
      <div className="shell">
        {/* Title, with the local time where /work keeps its count */}
        <header className="mb-20 flex items-end justify-between gap-6 md:mb-32">
          <h1
            ref={heading}
            id="about-title"
            data-focus-in
            className="text-[clamp(3rem,10vw,7.5rem)] leading-[0.92] font-normal tracking-[-0.04em]"
          >
            About <em className="font-serif text-[1.08em] tracking-[-0.01em]">me</em>
          </h1>
          <div data-about-meta className="hidden pb-2 text-right sm:block">
            <Clock />
          </div>
        </header>

        {/* The story */}
        <p
          ref={intro}
          className="max-w-[20em] text-[clamp(1.75rem,4.6vw,3.5rem)] leading-[1.08] tracking-[-0.035em]"
        >
          {about.intro.before}{" "}
          <em className="font-serif text-[1.08em] tracking-[-0.01em]">{about.intro.accent}</em>{" "}
          {about.intro.after}
        </p>

        <div className="mt-14 grid gap-6 md:mt-20 md:ml-[33.333%] md:max-w-xl">
          {about.body.map((para) => (
            <p
              key={para}
              data-about-body
              className="text-[1.0625rem] leading-relaxed text-muted md:text-lg"
            >
              {para}
            </p>
          ))}
        </div>

        {/* In short */}
        <section aria-labelledby="facts-title" className="mt-28 md:mt-44">
          <h2 id="facts-title" data-about-h2 className={`${H2} mb-10 md:mb-16`}>
            In <em className="font-serif text-[1.08em] tracking-[-0.01em]">short</em>
          </h2>
          <dl>
            {about.facts.map((f) => (
              <div
                key={f.label}
                data-about-row
                className="relative grid gap-2 py-6 md:grid-cols-[1fr_2fr] md:items-baseline md:gap-8 md:py-8"
              >
                <span
                  aria-hidden="true"
                  data-about-rule
                  className="absolute inset-x-0 bottom-0 h-px origin-left bg-line"
                />
                <dt data-about-cell className="label text-muted">
                  {f.label}
                </dt>
                <dd
                  data-about-cell
                  className="text-[clamp(1.375rem,2.6vw,2rem)] leading-[1.15] tracking-[-0.025em]"
                >
                  {f.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* So far */}
        <section aria-labelledby="path-title" className="mt-28 md:mt-44">
          <h2 id="path-title" data-about-h2 className={`${H2} mb-10 md:mb-16`}>
            So <em className="font-serif text-[1.08em] tracking-[-0.01em]">far</em>
          </h2>
          <ol>
            {about.path.map((p) => (
              <li
                key={`${p.when}-${p.what}`}
                data-about-row
                className="path-grid relative py-6 md:py-8"
              >
                <span
                  aria-hidden="true"
                  data-about-rule
                  className="absolute inset-x-0 bottom-0 h-px origin-left bg-line"
                />
                <span
                  data-about-cell
                  className="[grid-area:what] text-[clamp(1.375rem,2.6vw,2rem)] leading-[1.15] tracking-[-0.025em]"
                >
                  {p.what}
                </span>
                <span data-about-cell className="[grid-area:where] text-muted md:text-lg">
                  {p.where}
                </span>
                <span
                  data-about-cell
                  className="label [grid-area:when] text-right tabular-nums text-muted"
                >
                  {p.when}
                </span>
              </li>
            ))}
          </ol>
        </section>

        {/* Onward, into the work. Same row as the home page's. */}
        <div data-about-next className="mt-20 flex md:mt-28 md:justify-end">
          <Link
            href="/work"
            className="group flex w-full items-center justify-between gap-6 border-b border-line py-5 md:w-auto md:border-0 md:py-2"
          >
            <span className="flex items-baseline gap-3">
              <span className="link-line text-lg md:text-xl">All projects</span>
              <span className="label tabular-nums text-muted">
                ({String(projects.length).padStart(2, "0")})
              </span>
            </span>
            <span className="grid size-11 place-items-center rounded-full border border-line text-muted transition-colors duration-500 group-hover:border-accent/60 group-hover:text-accent">
              <ArrowUpRight className="size-5 rotate-45 transition-transform duration-700 ease-out-soft group-hover:translate-x-0.5" />
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}
