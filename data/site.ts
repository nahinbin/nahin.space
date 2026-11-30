// Site-wide copy and links. Edit freely; components read from here.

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
  },
} as const;

export const fullName = `${site.name.first} ${site.name.middle} ${site.name.last}`;
