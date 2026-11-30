// Projects. Edit this array; order = display order.
// `featured: true` puts a project on the home page (the first 4 featured are
// shown there); every project appears on /work.
// Everything marked PLACEHOLDER is stand-in content: replace it with yours.
// Preview images live in /public/projects (any size; shown at 4:3, cropped).

export type Project = {
  name: string;
  stack: string[];
  year: number;
  featured?: boolean;
  /** Live site or repo. Leave undefined to render the row without a link. */
  href?: string;
  image: { src: string; alt: string };
};

export const projects: Project[] = [
  {
    name: "F1 Telemetry Dashboard",
    stack: ["Next.js", "FastAPI", "FastF1"],
    year: 2025, // PLACEHOLDER: confirm year
    featured: true,
    href: undefined, // PLACEHOLDER: live URL or repo
    image: {
      src: "/projects/placeholder-1.svg", // PLACEHOLDER image
      alt: "F1 Telemetry Dashboard preview",
    },
  },
  {
    name: "Campus Planner", // PLACEHOLDER project
    stack: ["React Native", "Supabase"],
    year: 2025,
    featured: true,
    image: { src: "/projects/placeholder-2.svg", alt: "Campus Planner preview" },
  },
  {
    name: "Ledger", // PLACEHOLDER project
    stack: ["TypeScript", "tRPC", "Postgres"],
    year: 2024,
    featured: true,
    image: { src: "/projects/placeholder-3.svg", alt: "Ledger preview" },
  },
  {
    name: "Waveform", // PLACEHOLDER project
    stack: ["Web Audio", "Canvas", "WASM"],
    year: 2024,
    featured: true,
    image: { src: "/projects/placeholder-4.svg", alt: "Waveform preview" },
  },
  {
    name: "Terminal Folio", // PLACEHOLDER project
    stack: ["Go", "Bubble Tea"],
    year: 2024,
    image: { src: "/projects/placeholder-1.svg", alt: "Terminal Folio preview" },
  },
  {
    name: "Pitwall Bot", // PLACEHOLDER project
    stack: ["Python", "Discord.py"],
    year: 2023,
    image: { src: "/projects/placeholder-2.svg", alt: "Pitwall Bot preview" },
  },
  {
    name: "Study Sync", // PLACEHOLDER project
    stack: ["Vue", "Firebase"],
    year: 2023,
    image: { src: "/projects/placeholder-3.svg", alt: "Study Sync preview" },
  },
];

export const featuredProjects = projects.filter((p) => p.featured).slice(0, 4);
