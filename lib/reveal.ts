import { gsap, SplitText } from "./gsap";
import { DURATION } from "./motion";

/**
 * Section heading: words rise out of their own masks once, when the heading
 * scrolls into view. Call inside a gsap.context so it's cleaned up with it.
 * Reverts the split afterwards so the text is plain, responsive DOM again.
 */
export function revealHeading(el: HTMLElement) {
  const split = SplitText.create(el, {
    type: "words",
    mask: "words",
    wordsClass: "reveal-word",
  });

  gsap.from(split.words, {
    yPercent: 115,
    duration: DURATION.long,
    ease: "power4.out",
    stagger: 0.08,
    scrollTrigger: { trigger: el, start: "top 85%", once: true },
    onComplete: () => split.revert(),
  });
}
