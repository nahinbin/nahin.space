"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { REDUCED_MOTION_QUERY } from "@/lib/motion";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { site } from "@/data/site";
import Clock from "./Clock";
import Logo from "./Logo";
import NameGlyphs from "./NameGlyphs";
import { socialIcons } from "./Icons";

/**
 * The closing frame. A hairline, the essentials (local time, the mark,
 * socials), then the name set edge to edge, rising letter by letter as the
 * last of the page scrolls in, landing exactly when you hit the bottom.
 * Phone: the name stacks into the same poster as the hero, bookending the site.
 */
export default function Footer({ topHref = "#top" }: { topHref?: string }) {
  const root = useRef<HTMLElement>(null);
  const mark = useRef<HTMLElement>(null);
  const reduced = useMediaQuery(REDUCED_MOTION_QUERY);

  useEffect(() => {
    if (reduced !== false || !mark.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        mark.current!.querySelectorAll("[data-glyph]"),
        { yPercent: 115 },
        {
          yPercent: 0,
          ease: "power3.out",
          stagger: 0.035,
          scrollTrigger: {
            trigger: mark.current,
            start: "top bottom",
            end: "bottom bottom",
            scrub: 1,
          },
        },
      );
      gsap.from("[data-footer-row] > *", {
        autoAlpha: 0,
        y: 12,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.08,
        scrollTrigger: { trigger: "[data-footer-row]", start: "top 95%", once: true },
      });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <footer ref={root} className="relative overflow-clip">
      <div className="shell">
        <div
          data-footer-row
          className="grid grid-cols-[1fr_auto] items-end gap-6 border-t border-line pt-8 md:grid-cols-[1fr_auto_1fr] md:items-center"
        >
          <Clock />

          <a
            href={topHref}
            aria-label="Back to top"
            className="-m-2 hidden justify-self-center p-2 opacity-60 transition-opacity duration-500 hover:opacity-100 md:block"
          >
            <Logo className="h-5" />
          </a>

          <ul className="-mr-3 flex justify-self-end" aria-label="Elsewhere">
            {site.socials.map((s) => {
              const Icon = socialIcons[s.icon];
              return (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="grid size-11 place-items-center text-muted transition-colors duration-500 hover:text-accent"
                  >
                    <Icon className="size-5" />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Decorative: the name is already the page's h1. */}
      <div className="px-[clamp(1.25rem,5vw,3rem)] pt-20 pb-[2vw] md:px-[2vw] md:pt-28">
        <NameGlyphs
          as="p"
          ref={mark}
          decorative
          className="text-[29vw] leading-[0.86] font-normal tracking-[-0.04em] select-none md:text-[14.3vw] md:leading-[0.84] md:whitespace-nowrap"
          wordClassNames={[
            "block md:inline-block",
            "block ml-[0.55em] leading-[0.8] md:inline-block md:ml-0 md:leading-none",
            "block text-right md:inline-block md:text-left",
          ]}
        />
      </div>
    </footer>
  );
}
