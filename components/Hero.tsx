"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, SplitText } from "@/lib/gsap";
import { REDUCED_MOTION_QUERY } from "@/lib/motion";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { site } from "@/data/site";
import NameGlyphs from "./NameGlyphs";
import { ArrowUpRight } from "./Icons";

// Statement room tuning (vh = % of viewport height).
// First phrase plays as the room arrives (its top at 20% of the viewport),
// each next phrase one STEP_VH of scroll later, then TAIL_VH before release.
const STEPS: readonly number[] = site.statement.steps;
const FIRST_STEP_AT = 20;
const STEP_VH = 32;
const TAIL_VH = 22;
const ROOM_PIN_VH = (STEPS.length - 1) * STEP_VH - FIRST_STEP_AT + TAIL_VH;

// WebGL is client-only and not needed for first paint.
const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

/**
 * Two beats sharing one pinned canvas:
 *   1. Name screen: "Nahin Bin Monir" rises in on load, then drifts up and
 *      fades as you scroll. Letters swap typefaces under the cursor/finger.
 *   2. Statement room: the section holds still (sticky) while the headline
 *      steps into focus phrase by phrase, one scroll step at a time.
 * The light trails stay fixed behind both, then scroll away with them.
 */
export default function Hero() {
  const wrapper = useRef<HTMLDivElement>(null);
  const nameSection = useRef<HTMLElement>(null);
  const nameBlock = useRef<HTMLDivElement>(null);
  const nameHeading = useRef<HTMLElement>(null);
  const bottomRow = useRef<HTMLDivElement>(null);
  const statementSection = useRef<HTMLElement>(null);
  const statement = useRef<HTMLHeadingElement>(null);
  const aboutLink = useRef<HTMLAnchorElement>(null);
  const sceneDim = useRef<HTMLDivElement>(null);

  const reduced = useMediaQuery(REDUCED_MOTION_QUERY);
  const mobile = useMediaQuery("(max-width: 767px), (pointer: coarse)");
  const [sceneReady, setSceneReady] = useState(false);
  const [onscreen, setOnscreen] = useState(true);

  // Pause WebGL rendering whenever the whole hero block is out of view.
  useEffect(() => {
    const el = wrapper.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setOnscreen(entry.isIntersecting), {
      rootMargin: "100px 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Load reveal + scroll choreography (motion-allowed visitors only).
  useEffect(() => {
    if (reduced !== false) return;
    const name = nameHeading.current;
    const words = statement.current;
    if (!name || !words) return;

    let cancelled = false;
    const ctx = gsap.context(() => {}, wrapper);

    document.fonts.ready.then(() => {
      if (cancelled) return;

      ctx.add(() => {
        const masks = name.querySelectorAll("[data-name-mask]");

        // 1. Name: each word rises out of its own mask, then the masks open
        //    so swapped glyphs can overhang freely.
        gsap
          .timeline({
            delay: 0.45,
            onComplete: () => masks.forEach((m) => m.setAttribute("data-open", "")),
          })
          .set(name, { autoAlpha: 1 })
          .from(name.querySelectorAll("[data-name-word]"), {
            yPercent: 115,
            duration: 0.9,
            ease: "power4.out",
            stagger: 0.09,
          })
          .fromTo(
            "[data-reveal]",
            { autoAlpha: 0, y: 12 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.8,
              ease: "power3.out",
              stagger: 0.08,
              clearProps: "transform",
            },
            "-=0.45",
          );

        // 2. Scroll: name drifts up and dissolves as the statement arrives;
        //    the small bottom row clears out first so nothing sits on the line.
        gsap.to(bottomRow.current, {
          autoAlpha: 0,
          ease: "none",
          scrollTrigger: {
            trigger: nameSection.current,
            start: "top top",
            end: "35% top",
            scrub: true,
          },
        });
        gsap.to(nameBlock.current, {
          yPercent: -22,
          autoAlpha: 0,
          ease: "none",
          scrollTrigger: {
            trigger: nameSection.current,
            start: "top top",
            end: "bottom 15%",
            scrub: true,
          },
        });

        // The light steps back so the statement owns the screen.
        gsap.to(sceneDim.current, {
          opacity: 0.3,
          ease: "none",
          scrollTrigger: {
            trigger: statementSection.current,
            start: "top bottom",
            end: "top top",
            scrub: true,
          },
        });

        // 3. Statement room, stepped like pages: each scroll step past a
        //    threshold plays the next phrase into focus on its own clock
        //    (instant response, no scrub lag). Upcoming words wait as faint
        //    ghosts; scrolling back reverses. The room releases right after
        //    the last phrase lands.
        const split = SplitText.create(words, { type: "words" });
        gsap.set(split.words, { opacity: 0.08, filter: "blur(12px)", yPercent: 18 });
        let from = 0;
        STEPS.forEach((count, i) => {
          const group = split.words.slice(from, from + count);
          from += count;
          gsap.to(group, {
            opacity: 1,
            filter: "blur(0px)",
            yPercent: 0,
            duration: 0.7,
            ease: "power3.out",
            stagger: 0.07,
            scrollTrigger: {
              trigger: statementSection.current,
              start: `top ${FIRST_STEP_AT - i * STEP_VH}%`,
              toggleActions: "play none none reverse",
            },
          });
        });

        // Once the last phrase has landed, the quiet way into /about.
        gsap.fromTo(
          aboutLink.current,
          { autoAlpha: 0, y: 12 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.8,
            delay: 0.45,
            ease: "power3.out",
            scrollTrigger: {
              trigger: statementSection.current,
              start: `top ${FIRST_STEP_AT - (STEPS.length - 1) * STEP_VH}%`,
              toggleActions: "play none none reverse",
            },
          },
        );

        ScrollTrigger.refresh();
      });
    });

    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, [reduced]);

  const { before, accent, after } = site.statement;

  return (
    <div ref={wrapper} id="top" className="relative overflow-clip">
      {/* Pinned 3D layer, shared by both beats. */}
      <div
        aria-hidden="true"
        className="pointer-events-none sticky top-0 -mb-[100svh] h-svh"
      >
        <div ref={sceneDim} className="size-full">
          <div
            className="size-full transition-opacity duration-[1400ms] ease-out-soft"
            style={{ opacity: sceneReady ? 1 : 0 }}
          >
            {reduced !== null && mobile !== null && (
              <HeroScene
                active={onscreen}
                reduced={reduced}
                mobile={mobile}
                onReady={() => setSceneReady(true)}
              />
            )}
          </div>
        </div>
      </div>

      {/* Beat 1: name */}
      <section
        ref={nameSection}
        aria-label="Introduction"
        className="relative flex min-h-svh flex-col"
      >
        <div
          ref={nameBlock}
          className="shell flex flex-1 flex-col justify-end pb-8 md:pb-12"
        >
          <NameGlyphs
            ref={nameHeading}
            wave
            rootProps={{ "data-hero-headline": true }}
            className="text-[27vw] leading-[0.86] font-normal tracking-[-0.04em] md:text-[clamp(4rem,10.2vw,9.4rem)] md:leading-[0.9] md:whitespace-nowrap"
            wordClassNames={[
              "block md:inline-block",
              "block ml-[0.55em] leading-[0.8] md:inline-block md:ml-0 md:leading-none",
              "block text-right md:inline-block md:text-left",
            ]}
          />
        </div>

        <div ref={bottomRow} className="shell pb-6 md:pb-8">
          <p data-reveal className="text-[0.9375rem] leading-snug text-muted">
            {site.role}
          </p>
        </div>
      </section>

      {/* Beat 2: statement room. Tall section, sticky stage inside. */}
      <section
        ref={statementSection}
        aria-label="About"
        className="relative"
        style={{ height: reduced ? "100svh" : `calc(100svh + ${ROOM_PIN_VH}svh)` }}
      >
        <div className="sticky top-0 flex h-svh items-center">
          <div className="shell">
            <h2
              ref={statement}
              className="max-w-[7.2em] text-[clamp(2.75rem,12.5vw,6rem)] leading-[0.98] font-normal tracking-[-0.04em] md:text-[clamp(3rem,7vw,6rem)]"
            >
              {before}{" "}
              <em className="font-serif text-[1.08em] tracking-[-0.01em]">{accent}</em>{" "}
              {after}
            </h2>

            <Link
              ref={aboutLink}
              href="/about"
              data-hero-about
              className="group mt-10 inline-flex items-center gap-4 text-muted transition-colors duration-500 hover:text-text md:mt-14"
            >
              <span className="link-line text-base tracking-[-0.01em] md:text-lg">
                {site.aboutLink}
              </span>
              <span className="grid size-11 place-items-center rounded-full border border-line transition-colors duration-500 group-hover:border-accent/60 group-hover:text-accent">
                <ArrowUpRight className="size-5 rotate-45 transition-transform duration-700 ease-out-soft group-hover:translate-x-0.5" />
              </span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
