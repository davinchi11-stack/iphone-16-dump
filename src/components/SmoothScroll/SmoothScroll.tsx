import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "../../hooks/gsap";

/**
 * Lenis ⟷ ScrollTrigger bridge.
 * Lenis is driven by GSAP's ticker so there is a single rAF loop, and
 * ScrollTrigger is updated on every Lenis scroll event.
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      // touch devices keep native momentum – more reliable with pinned scenes
      syncTouch: false,
    });

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return null;
}
