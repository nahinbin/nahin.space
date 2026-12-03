// Site-wide copy and links. Edit freely; components read from here.
// Everything marked PLACEHOLDER is stand-in content: replace it with yours.

export const site = {
  // Rendered as: {first} <em>{middle}</em> {last}
  name: { first: "Nahin", middle: "Bin", last: "Monir" },
  role: "Developer & CS student",

  location: {
    label: "Cyberjaya, Malaysia",
    timeZone: "Asia/Kuala_Lumpur",
    utcLabel: "GMT+8",
  },

  // Revealed on scroll after the name. Rendered as: {before} <em>{accent}</em> {after}
  statement: {
    before: "I build things that",
    accent: "work",
    after: "and look good.",
    // Scroll steps: how many words each step reveals, in order.
    // [3, 2, 3] = "I build things" / "that work" / "and look good."
    steps: [3, 2, 3],
  },

  // The logo menu, in order. "/#id" jumps to a section on the home page.
  menu: [
    { label: "Home", href: "/#top" },
    { label: "Work", href: "/#work" },
    { label: "Archive", href: "/work" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/#contact" },
  ],

  // Settles in under the statement once its last word lands; links to /about.
  aboutLink: "More about me",

  email: "code@nahin.space", // PLACEHOLDER

  // Icon-only links in Contact. `icon` picks the drawn SVG.
  socials: [
    { label: "GitHub", href: "https://github.com/nahinbin", icon: "github" }, // PLACEHOLDER: confirm handle
    { label: "LinkedIn", href: "#", icon: "linkedin" }, // PLACEHOLDER
    { label: "X", href: "#", icon: "x" }, // PLACEHOLDER (or remove)
  ],
} as const;

export const fullName = `${site.name.first} ${site.name.middle} ${site.name.last}`;

export type SocialIcon = (typeof site.socials)[number]["icon"];
