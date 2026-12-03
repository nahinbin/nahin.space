// The /about page. Edit freely; the page reads everything from here.
// Everything marked PLACEHOLDER is stand-in copy: replace it with yours.

export const about = {
  // The big opening paragraph, brought into focus word by word as you
  // scroll. Rendered as: {before} <em>{accent}</em> {after}
  intro: {
    before:
      "I'm Nahin, a computer science student in Cyberjaya. I like building things end to end, from the interface people touch to the systems behind it, and I care about how it",
    accent: "feels",
    after: "as much as how it works.",
  }, // PLACEHOLDER

  // Smaller, quieter follow-up paragraphs.
  body: [
    "Most of what I build starts as a question I can't stop thinking about: a dataset I want to see properly, a tool I wish existed, a flow that should take one tap instead of five.", // PLACEHOLDER
    "Right now I'm studying, shipping side projects, and looking for teams that care about craft.", // PLACEHOLDER
  ],

  // "In short": label / value rows.
  facts: [
    { label: "Based in", value: "Cyberjaya, Malaysia" },
    { label: "Studying", value: "Computer Science, University name" }, // PLACEHOLDER
    { label: "Focus", value: "Web apps, interfaces, data tools" }, // PLACEHOLDER
    { label: "Toolkit", value: "TypeScript, React, Next.js, Python, FastAPI" }, // PLACEHOLDER
    { label: "Off-screen", value: "Formula 1, music, long walks" }, // PLACEHOLDER
  ],

  // "So far": newest first.
  path: [
    { when: "2024 – Now", what: "BSc Computer Science", where: "University name" }, // PLACEHOLDER
    { when: "2025", what: "Freelance web projects", where: "Independent" }, // PLACEHOLDER
    { when: "2023", what: "First shipped project", where: "Personal" }, // PLACEHOLDER
  ],
} as const;
