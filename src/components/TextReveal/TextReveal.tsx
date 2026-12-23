import { useLayoutEffect, useRef, type ElementType, type ReactNode } from "react";
import { gsap, ScrollTrigger, MQ } from "../../hooks/gsap";
import { buildReveal, type RevealMode, type RevealOptions } from "./reveal";

interface Props extends RevealOptions {
  as?: ElementType;
  mode: RevealMode;
  className?: string;
  children: ReactNode;
  start?: string;
}

/** Standalone, scroll-triggered text reveal (for copy that is not part of a pinned scene). */
export default function TextReveal({
  as: Tag = "div",
  mode,
  className,
  children,
  start = "top 86%",
  ...opts
}: Props) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add({ all: MQ.all, reduce: MQ.reduce }, (ctx) => {
      if (ctx.conditions?.reduce) return;
      const anim = buildReveal(el, mode, opts);
      if (mode === "scrub") {
        ScrollTrigger.create({
          trigger: el,
          start: "top 82%",
          end: "bottom 45%",
          scrub: true,
          animation: anim,
        });
      } else {
        anim.pause(0);
        ScrollTrigger.create({
          trigger: el,
          start,
          onEnter: () => anim.play(),
          onLeaveBack: () => anim.pause(0),
        });
      }
    });
    return () => mm.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, start]);

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
