"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { REDUCED_MOTION_QUERY } from "@/lib/motion";
import { scrubWords } from "@/lib/reveal";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { site } from "@/data/site";
import { Check, Copy } from "./Icons";

const MAGNET_RADIUS = 120; // px beyond the email's edges where the pull starts
const MAGNET_STRENGTH = { x: 0.12, y: 0.28 };
const MAGNET_MAX = { x: 28, y: 18 }; // px

export default function Contact() {
  const section = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<number | null>(null);

  const reduced = useMediaQuery(REDUCED_MOTION_QUERY);
  const canHover = useMediaQuery("(hover: hover) and (pointer: fine)");

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
      resetTimer.current = window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Clipboard blocked (insecure context, permissions): open mail instead.
      window.location.href = `mailto:${site.email}`;
    }
  }

  useEffect(
    () => () => {
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    },
    [],
  );

  // Magnetic pull: the email drifts gently toward a nearby cursor.
  useEffect(() => {
    const el = button.current;
    if (!el || !canHover || reduced !== false) return;

    const xTo = gsap.quickTo(el, "x", { duration: 0.8, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.8, ease: "power3.out" });

    const onMove = (e: PointerEvent) => {
      // Measure the untransformed box so the pull doesn't feed back on itself.
      const r = el.getBoundingClientRect();
      const tx = Number(gsap.getProperty(el, "x"));
      const ty = Number(gsap.getProperty(el, "y"));
      const left = r.left - tx;
      const top = r.top - ty;
      const near =
        e.clientX > left - MAGNET_RADIUS &&
        e.clientX < left + r.width + MAGNET_RADIUS &&
        e.clientY > top - MAGNET_RADIUS &&
        e.clientY < top + r.height + MAGNET_RADIUS;

      if (!near) {
        xTo(0);
        yTo(0);
        return;
      }
      const dx = e.clientX - (left + r.width / 2);
      const dy = e.clientY - (top + r.height / 2);
      xTo(gsap.utils.clamp(-MAGNET_MAX.x, MAGNET_MAX.x, dx * MAGNET_STRENGTH.x));
      yTo(gsap.utils.clamp(-MAGNET_MAX.y, MAGNET_MAX.y, dy * MAGNET_STRENGTH.y));
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      gsap.set(el, { x: 0, y: 0 });
    };
  }, [canHover, reduced]);

  // Scroll reveals, once.
  useEffect(() => {
    if (reduced !== false || !heading.current) return;
    const ctx = gsap.context(() => {
      scrubWords(heading.current!, { start: "top 90%", end: "top 55%", scrub: 1.2 });
      gsap.from("[data-contact-reveal]", {
        autoAlpha: 0,
        y: 20,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.1,
        scrollTrigger: { trigger: heading.current, start: "top 80%", once: true },
      });
    }, section);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      ref={section}
      id="contact"
      aria-labelledby="contact-title"
      className="relative"
    >
      <div className="shell flex flex-col gap-12 py-28 md:gap-16 md:py-44">
        <h2
          ref={heading}
          id="contact-title"
          className="text-[clamp(2.75rem,8vw,6rem)] leading-[0.95] font-normal tracking-[-0.04em]"
        >
          Let&rsquo;s <em className="font-serif text-[1.08em] tracking-[-0.01em]">talk</em>
        </h2>

        <div data-contact-reveal className="flex flex-col items-start gap-5">
          <button
            ref={button}
            type="button"
            onClick={copyEmail}
            aria-label={`Copy email address ${site.email}`}
            className="group flex max-w-full items-center gap-4 text-left md:gap-6"
          >
            <span className="relative min-w-0 text-[clamp(1.6rem,9vw,4.75rem)] leading-[1.1] tracking-[-0.03em] [overflow-wrap:anywhere]">
              {site.email}
              {/* Hairline that draws in on hover, in accent */}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-1 h-px origin-right scale-x-0 bg-accent transition-transform duration-700 ease-out-soft group-hover:origin-left group-hover:scale-x-100 group-focus-visible:origin-left group-focus-visible:scale-x-100"
              />
            </span>
            <span
              aria-hidden="true"
              className={`grid size-11 shrink-0 pointer-coarse:hidden place-items-center rounded-full border border-line text-muted transition-[opacity,scale,color,border-color] duration-500 ease-out-soft group-hover:border-accent/60 group-hover:text-text ${
                copied
                  ? "scale-100 opacity-100"
                  : "scale-90 opacity-0 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100"
              }`}
            >
              {copied ? <Check className="size-5 text-accent" /> : <Copy className="size-5" />}
            </span>
          </button>

          {/* Feedback only after the action; announced to screen readers. */}
          <p
            aria-live="polite"
            className={`label flex h-4 items-center gap-2 text-text transition-[opacity,translate] duration-500 ease-out-soft ${
              copied ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"
            }`}
          >
            {copied && (
              <>
                Copied <Check className="size-3.5 text-accent" />
              </>
            )}
          </p>
        </div>
      </div>

    </section>
  );
}
