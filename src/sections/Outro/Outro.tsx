import { useLayoutEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import ImageSequence, { scrubSequence, type SequenceHandle } from "../../components/ImageSequence/ImageSequence";
import { buildReveal } from "../../components/TextReveal/reveal";
import { HERO_SEQ } from "../../data/assets";
import { PRODUCT } from "../../data/product";
import { gsap, MQ, type Conditions } from "../../hooks/gsap";
import styles from "./Outro.module.scss";

export default function Outro() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const sub = useRef<HTMLParagraphElement>(null);
  const cta = useRef<HTMLDivElement>(null);
  const seq = useRef<SequenceHandle>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add({ all: MQ.all, mobile: MQ.mobile, reduce: MQ.reduce }, (ctx) => {
      const { mobile, reduce } = ctx.conditions as unknown as Conditions;
      const handle = seq.current!;

      if (reduce) {
        handle.playhead.frame = handle.count - 1;
        handle.render(true);
        gsap.set(stage.current, { opacity: 0.35 });
        return;
      }

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: mobile ? "+=260%" : "+=380%",
          pin: true,
          scrub: 1,
          anticipatePin: 1,
        },
      });

      gsap.set(sub.current, { autoAlpha: 0 });
      gsap.set(cta.current, { autoAlpha: 0 });

      // final reveal: the phones glide in behind a colossal headline, then recede
      scrubSequence(tl, handle, 0, 2.4);
      tl.fromTo(stage.current, { scale: 0.62, opacity: 0 }, { scale: mobile ? 1.0 : 1.08, opacity: 1, duration: 1.4 }, 0)
        .add(buildReveal(title.current!, "chars", { duration: 0.8, stagger: 0.05 }), 0.5)
        .to(stage.current, { opacity: 0.22, scale: mobile ? 1.12 : 1.22, duration: 1.2 }, 2.2)
        .set(sub.current, { autoAlpha: 1 }, 2.5)
        .add(buildReveal(sub.current!, "words", { duration: 0.5, stagger: 0.12 }), 2.5)
        .fromTo(cta.current, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 3.0)
        .to({}, { duration: 0.8 });
    });
    return () => mm.revert();
  }, []);

  return (
    <>
      <section ref={root} className={styles.outro} aria-label="iPhone 16. Experience more.">
        <div ref={stage} className={styles.stage}>
          <ImageSequence ref={seq} def={HERO_SEQ} rotateOnPortrait label="iPhone 16 in ultramarine" />
        </div>

        <div className={styles.copy}>
          <h2 ref={title} className={styles.title}>
            iPhone 16.
          </h2>
          <p ref={sub} className={styles.sub}>
            Experience more.
          </p>
          <div ref={cta} className={styles.cta}>
            <a className={styles.primary} href={PRODUCT.buyUrl} target="_blank" rel="noopener noreferrer">
              Buy iPhone 16 <ArrowUpRight size={20} strokeWidth={2.4} />
            </a>
            <a className={styles.secondary} href="#buy">
              Choose your finish
            </a>
          </div>
        </div>
      </section>

      <footer className={styles.footer}>
        <p>
          iPhone, Apple Intelligence and Camera Control are trademarks of Apple Inc.
        </p>
        <p>
          © 2026 Apple Inc. All rights reserved.
        </p>
      </footer>
    </>
  );
}
