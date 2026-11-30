"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, SplitText } from "@/lib/gsap";
import { REDUCED_MOTION_QUERY } from "@/lib/motion";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { site } from "@/data/site";
import Nav from "./Nav";
import Clock from "./Clock";

// WebGL is client-only and not needed for first paint.
const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

/**
 * Two beats sharing one pinned canvas:
 *   1. Name screen: "Nahin Bin Monir" rises in on load, then drifts up and
 *      fades as you scroll.
 *   2. Statement: the headline sharpens in word by word with scroll.
 * The racing line stays fixed behind both, then scrolls away with them.
 */
export default function Hero() {
  const wrapper = useRef<HTMLDivElement>(null);
  const nameSection = useRef<HTMLElement>(null);
  const nameBlock = useRef<HTMLDivElement>(null);
  const nameHeading = useRef<HTMLHeadingElement>(null);
  const bottomRow = useRef<HTMLDivElement>(null);
  const statementSection = useRef<HTMLElement>(null);
  const statement = useRef<HTMLHeadingElement>(null);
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

    let nameSplit: SplitText | null = null;
    let cancelled = false;
    const ctx = gsap.context(() => {}, wrapper);

    document.fonts.ready.then(() => {
      if (cancelled) return;

      ctx.add(() => {
        // 1. Name: each word rises out of its own mask.
        nameSplit = SplitText.create(name, {
          type: "words",
          mask: "words",
          wordsClass: "hero-word",
        });

        gsap
          .timeline({ delay: 0.45, onComplete: () => nameSplit?.revert() })
          .set(name, { autoAlpha: 1 })
          .from(nameSplit.words, {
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

        // The line steps back so the statement owns the screen.
        gsap.to(sceneDim.current, {
          opacity: 0.3,
          ease: "none",
          scrollTrigger: {
            trigger: statementSection.current,
            start: "top bottom",
            end: "center center",
            scrub: true,
          },
        });

        // 3. Statement: words come into focus one after another, scrubbed.
        SplitText.create(words, {
          type: "words",
          autoSplit: true,
          onSplit: (self) =>
            gsap.fromTo(
              self.words,
              { opacity: 0.08, filter: "blur(12px)", yPercent: 18 },
              {
                opacity: 1,
                filter: "blur(0px)",
                yPercent: 0,
                ease: "power2.out",
                stagger: 0.12,
                scrollTrigger: {
                  trigger: statementSection.current,
                  start: "top 72%",
                  end: "center 52%",
                  scrub: 0.8,
                },
              },
            ),
        });

        ScrollTrigger.refresh();
      });
    });

    return () => {
      cancelled = true;
      nameSplit?.revert();
      ctx.revert();
    };
  }, [reduced]);

  const { first, middle, last } = site.name;
  const { before, accent, after } = site.statement;

  return (
    <div ref={wrapper} id="top" className="relative">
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
        <Nav />

        <div
          ref={nameBlock}
          className="shell flex flex-1 flex-col justify-end pb-8 md:pb-12"
        >
          <h1
            ref={nameHeading}
            data-hero-headline
            className="text-[27vw] leading-[0.86] font-normal tracking-[-0.04em] md:text-[clamp(4rem,10.2vw,9.4rem)] md:leading-[0.9] md:whitespace-nowrap"
          >
            <span className="block md:inline">{first}</span>{" "}
            <em className="block pl-[0.55em] font-serif text-[1.08em] leading-[0.8] tracking-[-0.01em] md:inline md:pl-0 md:leading-none">
              {middle}
            </em>{" "}
            <span className="block text-right md:inline md:text-left">{last}</span>
          </h1>
        </div>

        {/* Mobile: role + clock stacked left, cue right. Desktop: three columns. */}
        <div
          ref={bottomRow}
          className="shell grid grid-cols-[1fr_auto] items-end gap-6 pb-6 md:grid-cols-[1fr_1fr_auto] md:pb-8"
        >
          <div className="flex flex-col gap-4 md:contents">
            <p data-reveal className="text-[0.9375rem] leading-snug text-muted">
              {site.role}
            </p>
            <div data-reveal>
              <Clock />
            </div>
          </div>
          <div data-reveal aria-hidden="true" className="scroll-cue" />
        </div>
      </section>

      {/* Beat 2: statement */}
      <section
        ref={statementSection}
        aria-label="About"
        className="relative flex min-h-svh items-center"
      >
        <div className="shell">
          <h2
            ref={statement}
            className="max-w-[7.2em] text-[clamp(2.75rem,12.5vw,6rem)] leading-[0.98] font-normal tracking-[-0.04em] md:text-[clamp(3rem,7vw,6rem)]"
          >
            {before}{" "}
            <em className="font-serif text-[1.08em] tracking-[-0.01em]">{accent}</em>{" "}
            {after}
          </h2>
        </div>
      </section>
    </div>
  );
}
