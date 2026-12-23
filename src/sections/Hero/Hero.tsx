import { useLayoutEffect, useRef } from "react";
import ImageSequence, { scrubSequence, type SequenceHandle } from "../../components/ImageSequence/ImageSequence";
import { buildReveal } from "../../components/TextReveal/reveal";
import { HERO_SEQ } from "../../data/assets";
import { gsap, MQ, type Conditions } from "../../hooks/gsap";
import styles from "./Hero.module.scss";

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const sub = useRef<HTMLParagraphElement>(null);
  const feats = useRef<HTMLParagraphElement>(null);
  const hint = useRef<HTMLDivElement>(null);
  const seq = useRef<SequenceHandle>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add({ all: MQ.all, mobile: MQ.mobile, reduce: MQ.reduce }, (ctx) => {
      const { mobile, reduce } = ctx.conditions as unknown as Conditions;
      const handle = seq.current!;

      if (reduce) {
        // static, fully-composed final state
        handle.playhead.frame = handle.count - 1;
        handle.render(true);
        gsap.set(root.current, { backgroundColor: "#000" });
        gsap.set(title.current, { color: "#f5f5f7" });
        gsap.set(feats.current, { autoAlpha: 0 });
        return;
      }

      // ── Opening: not scrubbed – plays on load ────────────────────────────
      const intro = gsap.timeline({ delay: 0.15 });
      intro
        .add(buildReveal(title.current!, "chars", { duration: 1.3 }), 0)
        .from(stage.current!.firstElementChild, { opacity: 0, duration: 1.6, ease: "power2.out" }, 0.1)
        .add(buildReveal(sub.current!, "words", { duration: 1 }), 0.7)
        .from(hint.current, { opacity: 0, y: 12, duration: 1 }, 1.6);

      // ── Scroll scene: phone scales in, sequence plays, background goes dark ─
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: mobile ? "+=170%" : "+=250%",
          pin: true,
          scrub: 1,
          anticipatePin: 1,
        },
      });

      tl.fromTo(stage.current, { scale: mobile ? 0.62 : 0.58 }, { scale: mobile ? 0.98 : 1, duration: 1 }, 0);
      scrubSequence(tl, handle, 0, 1);
      tl.to(root.current, { backgroundColor: "#000", duration: 0.4 }, 0.12)
        .to(title.current, { color: "#f5f5f7", duration: 0.4 }, 0.12)
        .to(hint.current, { opacity: 0, duration: 0.1 }, 0)
        .to(sub.current, { y: -40, opacity: 0, duration: 0.2 }, 0.42)
        // headline disappears as the phone zooms
        .to(title.current, { scale: 1.35, yPercent: -12, opacity: 0, duration: 0.3 }, 0.7)
        .add(buildReveal(feats.current!, "stagger", { duration: 0.2, stagger: 0.12 }), 0.82);
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className={styles.hero} id="top">
      <h1 ref={title} className={styles.title}>
        iPhone 16.
      </h1>

      <div ref={stage} className={styles.stage}>
        <ImageSequence ref={seq} def={HERO_SEQ} rotateOnPortrait label="iPhone 16 in ultramarine" />
      </div>

      <p ref={sub} className={styles.sub}>
        Hello, Apple Intelligence.
      </p>
      <p ref={feats} className={styles.feats}>
        A18 chip.
        <br />
        Camera Control.
        <br />
        48MP Fusion camera.
      </p>

      <div ref={hint} className={styles.hint} aria-hidden>
        <span>Scroll</span>
        <i />
      </div>
    </section>
  );
}
