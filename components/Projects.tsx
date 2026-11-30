"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { REDUCED_MOTION_QUERY } from "@/lib/motion";
import { scrubWords } from "@/lib/reveal";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { featuredProjects, projects } from "@/data/projects";
import ProjectList from "./ProjectList";
import { ArrowUpRight } from "./Icons";

/** Home page work section: four featured projects + a way into /work. */
export default function Projects() {
  const section = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const reduced = useMediaQuery(REDUCED_MOTION_QUERY);

  useEffect(() => {
    if (reduced !== false || !heading.current) return;
    const ctx = gsap.context(() => {
      scrubWords(heading.current!, { start: "top 90%", end: "top 55%", scrub: 1.2 });
      gsap.from("[data-all-work]", {
        autoAlpha: 0,
        y: 16,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: { trigger: "[data-all-work]", start: "top 95%", once: true },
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
          className="mb-14 text-[clamp(2.75rem,8vw,6rem)] leading-[0.95] font-normal tracking-[-0.04em] md:mb-24"
        >
          Selected <em className="font-serif text-[1.08em] tracking-[-0.01em]">work</em>
        </h2>

        <ProjectList projects={featuredProjects} />

        {/* Into the full archive. Phone: a full-width, thumb-sized row.
            Desktop: right-aligned, quiet until hovered. */}
        <div data-all-work className="mt-10 flex md:mt-14 md:justify-end">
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
    </section>
  );
}
