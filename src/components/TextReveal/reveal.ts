import { gsap, SplitText } from "../../hooks/gsap";

export type RevealMode =
  | "chars" // character-by-character
  | "words" // word-by-word
  | "lines" // line-by-line, masked
  | "mask" // whole block slides up from behind a mask
  | "clip" // clip-path wipe
  | "stagger" // staggered horizontal lines
  | "scrub"; // words light up as you scroll

export interface RevealOptions {
  duration?: number;
  stagger?: number;
  delay?: number;
}

/**
 * Builds (but does not place) an animation that reveals `el`.
 * Sections add the result to their own pinned timelines; <TextReveal/> wraps it in a ScrollTrigger.
 * Initial "hidden" state is applied immediately.
 */
export function buildReveal(
  el: Element,
  mode: RevealMode,
  { duration = 1, stagger, delay = 0 }: RevealOptions = {}
): gsap.core.Animation {
  switch (mode) {
    case "chars": {
      const split = SplitText.create(el, { type: "words,chars", mask: "chars", charsClass: "rv-char" });
      return gsap.from(split.chars, {
        yPercent: 115,
        rotate: 6,
        duration: duration * 0.9,
        stagger: stagger ?? 0.028,
        ease: "expo.out",
        delay,
      });
    }
    case "words": {
      const split = SplitText.create(el, { type: "words" });
      return gsap.from(split.words, {
        opacity: 0,
        y: 36,
        duration,
        stagger: stagger ?? 0.07,
        ease: "power3.out",
        delay,
      });
    }
    case "lines": {
      const split = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "rv-line" });
      return gsap.from(split.lines, {
        yPercent: 110,
        duration: duration * 1.1,
        stagger: stagger ?? 0.12,
        ease: "expo.out",
        delay,
      });
    }
    case "stagger": {
      const split = SplitText.create(el, { type: "lines" });
      return gsap.from(split.lines, {
        opacity: 0,
        x: -70,
        duration,
        stagger: stagger ?? 0.15,
        ease: "power4.out",
        delay,
      });
    }
    case "clip": {
      return gsap.fromTo(
        el,
        { clipPath: "inset(0 100% 0 0)" },
        { clipPath: "inset(0 0% 0 0)", duration: duration * 1.2, ease: "power4.inOut", delay }
      );
    }
    case "scrub": {
      const split = SplitText.create(el, { type: "words" });
      return gsap.fromTo(
        split.words,
        { opacity: 0.14 },
        { opacity: 1, ease: "none", stagger: stagger ?? 0.1, duration: 1, delay }
      );
    }
    case "mask":
    default: {
      const wrap = document.createElement("span");
      wrap.style.cssText = "display:block;overflow:hidden;";
      const inner = document.createElement("span");
      inner.style.cssText = "display:block;will-change:transform;";
      while (el.firstChild) inner.appendChild(el.firstChild);
      wrap.appendChild(inner);
      el.appendChild(wrap);
      return gsap.from(inner, { yPercent: 105, duration: duration * 1.1, ease: "expo.out", delay });
    }
  }
}
