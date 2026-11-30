import { gsap, SplitText } from "./gsap";

type ScrubOptions = {
  trigger?: Element;
  start?: string;
  end?: string;
  /** Seconds the words lag behind the scrollbar. Higher = more "resistance":
   *  a fast flick still plays out over this long instead of snapping. */
  scrub?: number;
};

/**
 * Same focus-in material, played on a timer instead of the scrollbar, for
 * text that's already on screen at load (e.g. the top of /work).
 */
export function focusWords(el: HTMLElement, delay = 0.3) {
  const split = SplitText.create(el, { type: "words" });
  gsap.set(el, { autoAlpha: 1 });
  return gsap.fromTo(
    split.words,
    { opacity: 0.08, filter: "blur(12px)", yPercent: 18 },
    {
      opacity: 1,
      filter: "blur(0px)",
      yPercent: 0,
      duration: 0.9,
      ease: "power3.out",
      stagger: 0.1,
      delay,
      onComplete: () => split.revert(),
    },
  );
}

/**
 * The site's signature motion: words come into focus one after another as
 * you scroll (blurred and faint → sharp), tied to the scrollbar so it plays
 * backwards too. Call inside a gsap.context so it's cleaned up with it.
 * Re-splits on resize (autoSplit) so line breaks stay correct.
 */
export function scrubWords(el: HTMLElement, opts: ScrubOptions = {}) {
  const { trigger = el, start = "top 88%", end = "top 50%", scrub = 1 } = opts;

  return SplitText.create(el, {
    type: "words",
    autoSplit: true,
    onSplit: (self) =>
      gsap.fromTo(
        self.words,
        { opacity: 0.08, filter: "blur(12px)", yPercent: 18 },
        {
          opacity: 1,
          filter: "blur(0px)",
          yPercent: 0,
          ease: "power2.out",
          stagger: 0.12,
          scrollTrigger: { trigger, start, end, scrub },
        },
      ),
  });
}
