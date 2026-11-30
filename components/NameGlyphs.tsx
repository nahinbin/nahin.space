"use client";

import { Fragment, useEffect, useRef, type ElementType } from "react";
import { site, fullName } from "@/data/site";

type Word = { text: string; italic: boolean; className: string };

type Props = {
  as?: ElementType;
  className?: string;
  /** Per-word layout classes: [first, middle, last]. */
  wordClassNames?: [string, string, string];
  /** Run an occasional glyph wave on touch devices (no hover there). */
  wave?: boolean;
  /** Decorative copy of the name (e.g. footer wordmark): hide from AT. */
  decorative?: boolean;
  /** Extra attributes for the root (e.g. data-hero-headline). */
  rootProps?: Record<string, string | boolean>;
  ref?: React.Ref<HTMLElement>;
};

const SETTLE_MS = 650; // how long a touched glyph holds its alternate face
const WAVE_STEP_MS = 55;
const WAVE_EVERY_MS = 7000;

/**
 * "Nahin Bin Monir", letter by letter. Every glyph has two faces:
 * Geist letters flip to Instrument Serif italic, and the italic "Bin" flips
 * to Geist. Hover (mouse) or drag a finger across (touch) to stir them.
 */
export default function NameGlyphs({
  as: Tag = "h1",
  className = "",
  wordClassNames = ["", "", ""],
  wave = false,
  decorative = false,
  rootProps = {},
  ref,
}: Props) {
  const root = useRef<HTMLElement | null>(null);

  const words: Word[] = [
    { text: site.name.first, italic: false, className: wordClassNames[0] },
    { text: site.name.middle, italic: true, className: wordClassNames[1] },
    { text: site.name.last, italic: false, className: wordClassNames[2] },
  ];

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const timers = new Map<Element, number>();

    const activate = (g: Element) => {
      g.setAttribute("data-alt", "");
      const prev = timers.get(g);
      if (prev) window.clearTimeout(prev);
      timers.set(
        g,
        window.setTimeout(() => {
          g.removeAttribute("data-alt");
          timers.delete(g);
        }, SETTLE_MS),
      );
    };

    const glyphAt = (x: number, y: number) =>
      document.elementFromPoint(x, y)?.closest("[data-glyph]") ?? null;

    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const g = (e.target as Element).closest("[data-glyph]");
      if (g && el.contains(g)) activate(g);
    };
    // Touch: pointer events stay on the first target, so hit-test instead.
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      const g = glyphAt(e.clientX, e.clientY);
      if (g && el.contains(g)) activate(g);
    };

    el.addEventListener("pointerover", onOver);
    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerdown", onMove, { passive: true });

    // Ambient wave for touch devices: a ripple through the letters now and
    // then, only while visible, never for reduced motion.
    let waveTimer: number | null = null;
    let visible = false;
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    const touchOnly = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const runWave = () => {
      if (!visible || document.hidden) return;
      el.querySelectorAll("[data-glyph]").forEach((g, i) =>
        window.setTimeout(() => activate(g), i * WAVE_STEP_MS),
      );
    };

    if (wave && touchOnly && !reduced) {
      io.observe(el);
      // First ripple lands just after the load reveal settles.
      const first = window.setTimeout(runWave, 2400);
      waveTimer = window.setInterval(runWave, WAVE_EVERY_MS);
      timers.set(el, first);
    }

    return () => {
      el.removeEventListener("pointerover", onOver);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onMove);
      io.disconnect();
      if (waveTimer) window.clearInterval(waveTimer);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [wave]);

  const setRefs = (node: HTMLElement | null) => {
    root.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) (ref as React.RefObject<HTMLElement | null>).current = node;
  };

  return (
    <Tag
      ref={setRefs}
      className={`touch-pan-y ${className}`}
      {...(decorative ? { "aria-hidden": true } : { "aria-label": fullName })}
      {...rootProps}
    >
      {words.map((w, wi) => (
        <Fragment key={w.text}>
          <span className={`name-mask ${w.className}`} data-name-mask>
            <span data-name-word className="inline-block whitespace-nowrap" aria-hidden="true">
              {[...w.text].map((ch, i) => (
                <span key={i} data-glyph className="glyph">
                  <span
                    className={`glyph-a ${
                      w.italic ? "font-serif text-[1.08em] tracking-[-0.01em] italic" : ""
                    }`}
                  >
                    {ch}
                  </span>
                  <span
                    className={`glyph-b ${
                      w.italic
                        ? "font-sans text-[0.93em] tracking-[-0.04em] not-italic"
                        : "font-serif text-[1.08em] tracking-[-0.01em] italic"
                    }`}
                  >
                    {ch}
                  </span>
                </span>
              ))}
            </span>
          </span>
          {wi < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
