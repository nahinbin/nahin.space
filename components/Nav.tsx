import Link from "next/link";
import { fullName } from "@/data/site";
import Logo from "./Logo";

/** Top bar: just the mark, centred. On the home page it returns to the top;
 *  elsewhere (e.g. /work) it links home. */
export default function Nav({ href = "#top" }: { href?: string }) {
  const className =
    "-m-2 block p-2 text-text transition-opacity duration-500 hover:opacity-70";
  const label = `${fullName}, home`;

  return (
    <header className="shell relative z-10 flex justify-center pt-6 md:pt-8">
      <div data-reveal>
        {href.startsWith("/") ? (
          <Link href={href} aria-label={label} className={className}>
            <Logo className="h-8 md:h-10" preload />
          </Link>
        ) : (
          <a href={href} aria-label={label} className={className}>
            <Logo className="h-8 md:h-10" preload />
          </a>
        )}
      </div>
    </header>
  );
}
