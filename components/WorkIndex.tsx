"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { REDUCED_MOTION_QUERY } from "@/lib/motion";
import { focusWords } from "@/lib/reveal";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { projects } from "@/data/projects";
import ProjectList from "./ProjectList";

/** /work: every project, same rows and interactions as the home page. */
export default function WorkIndex() {
  const root = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const reduced = useMediaQuery(REDUCED_MOTION_QUERY);

  useEffect(() => {
    if (reduced !== false || !heading.current) return;
    let cancelled = false;
    const ctx = gsap.context(() => {}, root);
    document.fonts.ready.then(() => {
      if (cancelled) return;
      ctx.add(() => {
        focusWords(heading.current!, 0.2);
        gsap.from("[data-work-count]", { autoAlpha: 0, duration: 0.8, delay: 0.6 });
      });
    });
    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, [reduced]);

  return (
    <section ref={root} aria-labelledby="all-work-title" className="pt-28 pb-28 md:pt-40 md:pb-44">
      <div className="shell">
        <div className="mb-14 flex items-end justify-between gap-6 md:mb-24">
          <h1
            ref={heading}
            id="all-work-title"
            data-focus-in
            className="text-[clamp(3rem,10vw,7.5rem)] leading-[0.92] font-normal tracking-[-0.04em]"
          >
            All <em className="font-serif text-[1.08em] tracking-[-0.01em]">work</em>
          </h1>
          <p data-work-count className="label pb-2 tabular-nums text-muted">
            {String(projects.length).padStart(2, "0")} projects
          </p>
        </div>

        <ProjectList projects={projects} />
      </div>
    </section>
  );
}
