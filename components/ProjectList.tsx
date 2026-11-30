"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { REDUCED_MOTION_QUERY } from "@/lib/motion";
import { scrubWords } from "@/lib/reveal";
import { useMediaQuery } from "@/lib/useMediaQuery";
import type { Project } from "@/data/projects";
import ProjectRow from "./ProjectRow";

/**
 * The project rows plus everything that animates them:
 *  - mouse: a preview that trails the cursor and reels to the hovered project
 *  - scroll: dividers draw in, names come into focus word by word (scrubbed),
 *    touch thumbnails unmask and drift with a little parallax
 */
export default function ProjectList({ projects }: { projects: Project[] }) {
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const preview = useRef<HTMLDivElement>(null);

  const reduced = useMediaQuery(REDUCED_MOTION_QUERY);
  const canHover = useMediaQuery("(hover: hover) and (pointer: fine)");
  const [active, setActive] = useState(0);
  const [hovering, setHovering] = useState(false);

  // Floating preview follows the cursor with a soft lerp (mouse devices only).
  useEffect(() => {
    const el = preview.current;
    const ul = list.current;
    if (!canHover || !el || !ul) return;

    gsap.set(el, { xPercent: 0, yPercent: -50 });
    const lag = reduced ? 0 : 0.75;
    const GAP = 32; // px between cursor and preview
    const EDGE = 24; // px kept clear of the viewport edge
    const xTo = gsap.quickTo(el, "x", { duration: lag, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: lag, ease: "power3.out" });

    let placed = false;
    const onMove = (e: PointerEvent) => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const x = Math.min(e.clientX + GAP, window.innerWidth - w - EDGE);
      const y = gsap.utils.clamp(h / 2 + EDGE, window.innerHeight - h / 2 - EDGE, e.clientY);
      if (!placed) {
        // First move: jump into place instead of flying in from the corner.
        gsap.set(el, { x, y });
        placed = true;
      }
      xTo(x);
      yTo(y);
    };
    const onEnter = () => setHovering(true);
    const onLeave = () => {
      setHovering(false);
      placed = false;
    };

    ul.addEventListener("pointermove", onMove);
    ul.addEventListener("pointerenter", onEnter);
    ul.addEventListener("pointerleave", onLeave);
    return () => {
      ul.removeEventListener("pointermove", onMove);
      ul.removeEventListener("pointerenter", onEnter);
      ul.removeEventListener("pointerleave", onLeave);
    };
  }, [canHover, reduced]);

  // Scroll choreography (motion-allowed visitors only).
  useEffect(() => {
    if (reduced !== false) return;
    const ctx = gsap.context(() => {
      const rows = gsap.utils.toArray<HTMLElement>("[data-row]");

      // Dividers draw in and meta settles, once, as rows arrive.
      gsap.set("[data-row-rule]", { scaleX: 0 });
      gsap.set("[data-row-meta]", { autoAlpha: 0, y: 12 });
      ScrollTrigger.batch(rows, {
        start: "top 90%",
        once: true,
        onEnter: (batch) => {
          gsap
            .timeline()
            .to(
              batch.map((r) => r.querySelector("[data-row-rule]")),
              { scaleX: 1, duration: 1.2, ease: "expo.out", stagger: 0.08 },
            )
            .to(
              batch.flatMap((r) => [...r.querySelectorAll("[data-row-meta]")]),
              { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.04 },
              0.15,
            );
        },
      });

      // Names focus in word by word, tied to the scrollbar.
      rows.forEach((row) => {
        const name = row.querySelector<HTMLElement>("[data-row-name]");
        if (name) scrubWords(name, { trigger: row, start: "top 95%", end: "top 62%", scrub: 1 });
      });

      // Touch thumbnails: unmask once, then drift slower than the page.
      gsap.utils.toArray<HTMLElement>("[data-row-thumb]").forEach((thumb) => {
        if (getComputedStyle(thumb).display === "none") return;
        gsap.fromTo(
          thumb,
          { clipPath: "inset(0% 0% 100% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.1,
            ease: "expo.out",
            scrollTrigger: { trigger: thumb, start: "top 90%", once: true },
          },
        );
        gsap.fromTo(
          thumb.querySelector("[data-row-thumb-inner]"),
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: { trigger: thumb, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });
    }, root);
    return () => ctx.revert();
  }, [reduced, projects]);

  return (
    <div ref={root}>
      <ul ref={list} className="project-list">
        {projects.map((p, i) => (
          <ProjectRow key={p.name} project={p} index={i} onActivate={setActive} />
        ))}
      </ul>

      {/* Floating preview (mouse devices). A vertical reel: the active
          project's image slides into the frame. */}
      {canHover && (
        <div
          ref={preview}
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-30 aspect-[4/3] w-[min(24rem,30vw)]"
        >
          <div
            className="size-full overflow-hidden bg-surface transition-[clip-path,opacity,scale] duration-700 ease-out-soft"
            style={{
              clipPath: hovering ? "inset(0% 0% 0% 0%)" : "inset(50% 50% 50% 50%)",
              opacity: hovering ? 1 : 0,
              scale: hovering ? "1" : "0.92",
            }}
          >
            <div
              className="size-full transition-transform duration-700 ease-out-soft"
              style={{ transform: `translateY(${-active * 100}%)` }}
            >
              {projects.map((p) => (
                <div key={p.name} className="relative size-full">
                  <Image
                    src={p.image.src}
                    alt=""
                    fill
                    sizes="24rem"
                    className="object-cover"
                    unoptimized={p.image.src.endsWith(".svg")}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
