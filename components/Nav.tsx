import { fullName } from "@/data/site";
import Logo from "./Logo";

const links = [
  { href: "#work", label: "Work" },
  { href: "#contact", label: "Contact" },
];

/** Top bar: logo left, two quiet links right. */
export default function Nav() {
  return (
    <header className="shell relative z-10 flex items-center justify-between pt-6 md:pt-8">
      <a
        href="#top"
        aria-label={`${fullName}, home`}
        className="-m-2 p-2 text-text transition-opacity duration-500 hover:opacity-70"
        data-reveal
      >
        <Logo className="size-8" />
      </a>

      <nav aria-label="Primary" data-reveal>
        <ul className="label flex gap-7 md:gap-10">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="link-line text-text">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
