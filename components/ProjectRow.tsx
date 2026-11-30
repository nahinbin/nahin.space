import Image from "next/image";
import type { Project } from "@/data/projects";
import { ArrowUpRight } from "./Icons";

type Props = {
  project: Project;
  index: number;
  onActivate: (index: number) => void;
};

/**
 * One large row. Mouse devices get hover feedback (handled with the floating
 * preview in Projects); touch devices get the preview inline, revealed on scroll.
 */
export default function ProjectRow({ project, index, onActivate }: Props) {
  const n = String(index + 1).padStart(2, "0");
  const linkProps = project.href
    ? { href: project.href, target: "_blank", rel: "noopener noreferrer" }
    : {};
  const Tag = project.href ? "a" : "div";

  return (
    <li className="project-row group relative" data-row>
      {/* Divider drawn in on reveal */}
      <span
        aria-hidden="true"
        data-row-rule
        className="absolute inset-x-0 bottom-0 h-px origin-left bg-line"
      />

      <Tag
        {...linkProps}
        onPointerEnter={() => onActivate(index)}
        onFocus={() => onActivate(index)}
        className="block py-8 md:py-10"
      >
        <div data-row-content className="row-grid">
          <span className="label [grid-area:idx] tabular-nums text-muted">{n}</span>

          <h3 className="[grid-area:name] text-[clamp(1.875rem,4.4vw,3.25rem)] leading-[1.02] font-normal tracking-[-0.035em] transition-transform duration-700 ease-out-soft can-hover:group-hover:translate-x-2.5">
            {project.name}
          </h3>

          <p className="label [grid-area:stack] text-muted">
            {project.stack.join(" · ")}
          </p>

          <span className="label [grid-area:year] text-right tabular-nums text-muted">
            {project.year}
          </span>

          <ArrowUpRight
            className={`[grid-area:arrow] size-5 self-baseline justify-self-end text-muted transition duration-700 ease-out-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent ${
              project.href ? "" : "opacity-30"
            }`}
          />
        </div>

        {/* Touch devices: the preview lives in the row itself. */}
        <div
          data-row-thumb
          className="relative mt-6 hidden aspect-[4/3] overflow-hidden bg-surface no-hover:block md:ml-[calc(4rem+2rem)] md:max-w-xl"
        >
          <Image
            src={project.image.src}
            alt={project.image.alt}
            fill
            sizes="(min-width: 768px) 36rem, 100vw"
            className="object-cover"
            unoptimized={project.image.src.endsWith(".svg")}
          />
        </div>
      </Tag>
    </li>
  );
}
