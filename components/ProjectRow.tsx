import Image from "next/image";
import type { Project } from "@/data/projects";
import { ArrowUpRight } from "./Icons";

type Props = {
  project: Project;
  index: number;
  onActivate: (index: number) => void;
};

/**
 * One large row. Mouse devices get hover feedback (and the floating preview,
 * handled by ProjectList); touch devices get the preview inline, which
 * unmasks and drifts with scroll.
 */
export default function ProjectRow({ project, index, onActivate }: Props) {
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
        <div className="row-grid">
          <h3
            data-row-name
            className="[grid-area:name] text-[clamp(2rem,4.4vw,3.25rem)] leading-[1.02] font-normal tracking-[-0.035em] transition-transform duration-700 ease-out-soft pointer-fine:group-hover:translate-x-2.5"
          >
            {project.name}
          </h3>

          <p data-row-meta className="label [grid-area:stack] text-muted">
            {project.stack.join(" · ")}
          </p>

          <span
            data-row-meta
            className="label [grid-area:year] text-right tabular-nums text-muted"
          >
            {project.year}
          </span>

          <span data-row-meta className="[grid-area:arrow] self-baseline justify-self-end">
            <ArrowUpRight
              className={`size-5 text-muted transition duration-700 ease-out-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent ${
                project.href ? "" : "opacity-30"
              }`}
            />
          </span>
        </div>

        {/* Touch devices: the preview lives in the row itself. The inner
            layer is taller than the frame so it can drift (parallax). */}
        <div
          data-row-thumb
          className="relative mt-6 hidden aspect-[4/3] overflow-hidden bg-surface pointer-coarse:block md:max-w-xl"
        >
          <div data-row-thumb-inner className="absolute inset-x-0 -top-[8%] h-[116%]">
            <Image
              src={project.image.src}
              alt={project.image.alt}
              fill
              sizes="(min-width: 768px) 36rem, 100vw"
              className="object-cover"
              unoptimized={project.image.src.endsWith(".svg")}
            />
          </div>
        </div>
      </Tag>
    </li>
  );
}
