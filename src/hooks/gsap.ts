import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText };

/** Media conditions shared by every section's gsap.matchMedia() call. */
export const MQ = {
  all: "all",
  desktop: "(min-width: 768px)",
  mobile: "(max-width: 767px)",
  reduce: "(prefers-reduced-motion: reduce)",
} as const;

export interface Conditions {
  desktop: boolean;
  mobile: boolean;
  reduce: boolean;
}
