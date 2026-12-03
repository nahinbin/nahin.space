"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { gsap } from "@/lib/gsap";
import { getLenis, jumpTo } from "@/lib/lenis";
import { prefersReducedMotion } from "@/lib/motion";
import { fullName, site } from "@/data/site";
import { projects } from "@/data/projects";
import Clock from "./Clock";
import Logo from "./Logo";
import { ArrowUpRight, socialIcons } from "./Icons";

const MENU_ID = "site-menu";
const CLOSED = "inset(0% 0% 100% 0%)";
const OPEN = "inset(0% 0% 0% 0%)";

/** "/#work" -> { path: "/", hash: "work" } */
function parse(href: string) {
  const [path, hash = ""] = href.split("#");
  return { path: path || "/", hash };
}

/**
 * The logo is the only navigation. Tap it and a curtain drops over the page:
 * the menu set large, each word rising out of its own mask like the name.
 * Tap it again (or pick a place) and the curtain lifts on where you're going.
 * The mark tucks away while you scroll down and comes back when you scroll up.
 */
export default function Nav() {
  const pathname = usePathname();
  const router = useRouter();

  const logo = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const isOpen = useRef(false);
  const lastY = useRef(0); // scroll position the tuck logic measures from
  // Set when a pick changes route: the section to land on once the new page
  // is in (null = top). undefined = nothing pending.
  const landing = useRef<string | null | undefined>(undefined);

  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const [tucked, setTucked] = useState(false);

  // ---- curtain -----------------------------------------------------------

  const animate = useCallback((opening: boolean, onDone?: () => void) => {
    const el = panel.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    timeline.current?.kill();

    const tl = gsap.timeline({ onComplete: onDone });
    if (opening) {
      gsap.set(el, { visibility: "visible" });
      tl.fromTo(el, { clipPath: CLOSED }, { clipPath: OPEN, duration: 0.9, ease: "power4.out" })
        .fromTo(
          q("[data-menu-word]"),
          { yPercent: 115 },
          { yPercent: 0, duration: 0.95, ease: "power4.out", stagger: 0.07 },
          0.12,
        )
        .fromTo(
          q("[data-menu-rule]"),
          { scaleX: 0 },
          { scaleX: 1, duration: 1.1, ease: "power3.out", stagger: 0.07 },
          0.18,
        )
        .fromTo(
          q("[data-menu-fade]"),
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.05 },
          0.42,
        );
    } else {
      tl.to(q("[data-menu-word]"), {
        yPercent: -115,
        duration: 0.45,
        ease: "power3.in",
        stagger: 0.03,
      })
        .to(q("[data-menu-fade]"), { autoAlpha: 0, duration: 0.3 }, 0)
        .to(el, { clipPath: CLOSED, duration: 0.75, ease: "power3.inOut" }, 0.14)
        .set(el, { visibility: "hidden" });
    }

    timeline.current = tl;
    if (prefersReducedMotion()) tl.progress(1);
  }, []);

  const lock = (on: boolean) => {
    document.documentElement.classList.toggle("menu-open", on);
    const lenis = getLenis();
    if (on) lenis?.stop();
    else lenis?.start();
  };

  /** Which menu item describes where the visitor is right now. */
  const whereAmI = useCallback(() => {
    const mid = window.innerHeight * 0.5;
    let match: string | null = null;
    for (const item of site.menu) {
      const { path, hash } = parse(item.href);
      if (path !== pathname) continue;
      const el = hash ? document.getElementById(hash) : null;
      if (!el || el.getBoundingClientRect().top < mid) match = item.href;
    }
    return match;
  }, [pathname]);

  const show = () => {
    isOpen.current = true;
    setCurrent(whereAmI());
    setChosen(null);
    setTucked(false);
    setOpen(true);
    lock(true);
    animate(true);
  };

  /** Lift the curtain. `beforeLift` runs while the page is still covered. */
  const hide = useCallback(
    (beforeLift?: () => void) => {
      if (!isOpen.current) return;
      isOpen.current = false;
      beforeLift?.();
      // A jump isn't the visitor scrolling down: keep the mark in view.
      lastY.current = window.scrollY;
      lock(false);
      setOpen(false);
      animate(false);
      if (panel.current?.contains(document.activeElement)) {
        button.current?.focus({ preventScroll: true });
      }
    },
    [animate],
  );

  const pick = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    // Let new-tab/window clicks behave normally.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation(); // Lenis would otherwise smooth-scroll the anchor too
    setChosen(href);

    const { path, hash } = parse(href);
    if (path === pathname) {
      hide(() => jumpTo(hash ? document.getElementById(hash) : null));
      return;
    }
    // Another page: settle this one at the top behind the curtain, go, and
    // lift once the new page is in (see the pathname effect below).
    jumpTo(null);
    landing.current = hash || null;
    router.push(href, { scroll: false });
  };

  // Route changed while open (a pick, or back/forward): land, then lift.
  useEffect(() => {
    if (!isOpen.current) return;
    const target = landing.current;
    landing.current = undefined;
    hide(
      target === undefined
        ? undefined
        : () => jumpTo(target ? document.getElementById(target) : null),
    );
  }, [pathname, hide]);

  // ---- keyboard: focus in, Escape out, Tab stays inside ------------------

  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLElement>("[data-menu-link]")?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        hide();
        return;
      }
      if (e.key !== "Tab" || !panel.current || !button.current) return;
      const stops = [
        button.current,
        ...panel.current.querySelectorAll<HTMLElement>("a[href], button"),
      ];
      const i = stops.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey
        ? i <= 0 ? stops.length - 1 : i - 1
        : i === stops.length - 1 ? 0 : i + 1;
      e.preventDefault();
      stops[next].focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, hide]);

  // ---- the mark tucks away on the way down, returns on the way up -------

  useEffect(() => {
    let frame = 0;
    const THRESHOLD = 8;
    lastY.current = window.scrollY;

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        const delta = y - lastY.current;
        if (isOpen.current) {
          lastY.current = y;
          return;
        }
        if (y < 120) setTucked(false);
        else if (delta > THRESHOLD) setTucked(true);
        else if (delta < -THRESHOLD) setTucked(false);
        if (Math.abs(delta) > THRESHOLD) lastY.current = y;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // ---- first load: the mark arrives just after the name -----------------

  useEffect(() => {
    const el = logo.current;
    if (!el || prefersReducedMotion()) return;
    let cancelled = false;
    let tween: gsap.core.Tween | null = null;
    const delay = window.location.pathname === "/" ? 1.05 : 0.35;

    document.fonts.ready.then(() => {
      if (cancelled) return;
      tween = gsap.fromTo(
        el,
        { autoAlpha: 0, y: 12 },
        { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out", delay, clearProps: "transform" },
      );
    });
    return () => {
      cancelled = true;
      tween?.kill();
      gsap.set(el, { autoAlpha: 1, clearProps: "transform" });
    };
  }, []);

  // Never leave the page locked if this unmounts mid-menu.
  useEffect(() => () => lock(false), []);

  // ---- render ------------------------------------------------------------

  return (
    <>
      <header
        className={`pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center pt-6 transition-transform duration-700 ease-out-soft md:pt-8 ${
          tucked ? "-translate-y-[160%]" : "translate-y-0"
        }`}
      >
        <div ref={logo} data-nav-logo className="pointer-events-auto">
          <button
            ref={button}
            type="button"
            onClick={() => (isOpen.current ? hide() : show())}
            aria-expanded={open}
            aria-controls={MENU_ID}
            aria-label={`${fullName}, menu`}
            data-open={open || undefined}
            className="group relative -m-3 block p-3 text-text"
          >
            <Logo
              className="h-8 transition-opacity duration-500 group-hover:opacity-70 group-data-open:opacity-100 md:h-10"
              preload
            />
            {/* The only state cue: a hairline that draws in on hover and
                turns accent while the menu is open. */}
            <span
              aria-hidden="true"
              className="absolute inset-x-[38%] bottom-1 h-px origin-center scale-x-0 bg-muted transition-[scale,background-color] duration-700 ease-out-soft group-hover:scale-x-100 group-focus-visible:scale-x-100 group-data-open:scale-x-100 group-data-open:bg-accent"
            />
          </button>
        </div>
      </header>

      <div
        ref={panel}
        id={MENU_ID}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        inert={!open}
        data-lenis-prevent
        className="invisible fixed inset-0 z-40 flex flex-col overflow-y-auto overscroll-contain bg-bg [clip-path:inset(0%_0%_100%_0%)]"
      >
        <nav
          aria-label="Site"
          className="shell flex flex-1 flex-col justify-end pt-24 pb-8 md:justify-center md:pt-32 md:pb-12"
        >
          <ul className="menu-list" data-chosen={chosen ? "" : undefined}>
            {site.menu.map((item) => {
              const isCurrent = item.href === current;
              const isChosen = item.href === chosen;
              const count = item.href === "/work" ? projects.length : null;
              return (
                <li
                  key={item.href}
                  className="menu-item group relative"
                  data-current={isCurrent || undefined}
                  data-chosen={isChosen || undefined}
                >
                  <span
                    aria-hidden="true"
                    data-menu-rule
                    className="absolute inset-x-0 bottom-0 h-px origin-left bg-line"
                  />
                  <Link
                    href={item.href}
                    scroll={false}
                    onClick={(e) => pick(e, item.href)}
                    aria-current={isCurrent ? "page" : undefined}
                    data-menu-link
                    className="flex items-end justify-between gap-6 py-3 md:py-4"
                  >
                    <span className="flex items-start gap-3 md:gap-4">
                      {/* Mask: the word rises out of it on open */}
                      <span className="menu-mask text-[clamp(2.5rem,min(14vw,7.6svh),4.5rem)] leading-[0.95] tracking-[-0.045em] md:text-[clamp(3.25rem,min(7.6vw,10.5svh),6.75rem)] md:leading-[0.92]">
                        <span data-menu-word className="menu-faces">
                          <span className="menu-face-a">{item.label}</span>
                          <span className="menu-face-b" aria-hidden="true">
                            {item.label}
                          </span>
                        </span>
                      </span>
                      {count !== null && (
                        <span data-menu-fade className="label mt-2 tabular-nums text-muted md:mt-4">
                          ({String(count).padStart(2, "0")})
                        </span>
                      )}
                    </span>

                    <span data-menu-fade className="mb-2 md:mb-5">
                      <ArrowUpRight className="menu-arrow size-5 text-muted md:size-7" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="shell pb-6 md:pb-8">
          <div className="grid grid-cols-[1fr_auto] items-end gap-x-6 gap-y-6 md:grid-cols-[1fr_auto_1fr]">
            <a
              data-menu-fade
              href={`mailto:${site.email}`}
              className="col-span-2 justify-self-start text-lg tracking-[-0.02em] md:col-span-1 md:col-start-2 md:row-start-1 md:justify-self-center"
            >
              <span className="link-line">{site.email}</span>
            </a>

            <div data-menu-fade className="md:col-start-1 md:row-start-1">
              <Clock />
            </div>

            <ul data-menu-fade className="-mr-3 flex justify-self-end md:col-start-3 md:row-start-1" aria-label="Elsewhere">
              {site.socials.map((s) => {
                const Icon = socialIcons[s.icon];
                return (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className="grid size-11 place-items-center text-muted transition-colors duration-500 hover:text-accent"
                    >
                      <Icon className="size-5" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
