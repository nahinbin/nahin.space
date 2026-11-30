"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { REDUCED_MOTION_QUERY } from "@/lib/motion";
import { revealHeading } from "@/lib/reveal";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { projects } from "@/data/projects";
import ProjectRow from "./ProjectRow";

export default function Projects() {
  const section = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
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

  // Scroll reveals, once: heading words rise; each row's divider draws in
  // and its content settles; touch thumbnails unmask top-down.
  useEffect(() => {
    if (reduced !== false || !heading.current) return;
    const ctx = gsap.context(() => {
      revealHeading(heading.current!);

      const rows = gsap.utils.toArray<HTMLElement>("[data-row]");
      gsap.set("[data-row-rule]", { scaleX: 0 });
      gsap.set("[data-row-content]", { autoAlpha: 0, y: 24 });

      ScrollTrigger.batch(rows, {
        start: "top 88%",
        once: true,
        onEnter: (batch) => {
          const tl = gsap.timeline();
          tl.to(
            batch.map((r) => r.querySelector("[data-row-rule]")),
            { scaleX: 1, duration: 1.2, ease: "expo.out", stagger: 0.08 },
          ).to(
            batch.map((r) => r.querySelector("[data-row-content]")),
            { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.08 },
            0.1,
          );
        },
      });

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
        gsap.from(thumb.querySelector("img"), {
          scale: 1.12,
          duration: 1.4,
          ease: "expo.out",
          scrollTrigger: { trigger: thumb, start: "top 90%", once: true },
        });
      });
    }, section);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      ref={section}
      id="work"
      aria-labelledby="work-title"
      className="relative py-28 md:py-44"
    >
      <div className="shell">
        <h2
          ref={heading}
          id="work-title"
          className="text-[clamp(2.75rem,8vw,6rem)] leading-[0.95] font-normal tracking-[-0.04em]"
        >
          Selected <em className="font-serif text-[1.08em] tracking-[-0.01em]">work</em>
        </h2>

        <ul ref={list} className="project-list mt-14 md:mt-24">
          {projects.map((p, i) => (
            <ProjectRow key={p.name} project={p} index={i} onActivate={setActive} />
          ))}
        </ul>
      </div>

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
    </section>
  );
}
