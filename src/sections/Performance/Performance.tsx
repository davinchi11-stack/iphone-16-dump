import { useLayoutEffect, useRef } from "react";
import ImageSequence, { scrubSequence, type SequenceHandle } from "../../components/ImageSequence/ImageSequence";
import TextReveal from "../../components/TextReveal/TextReveal";
import { buildReveal } from "../../components/TextReveal/reveal";
import { IMAGES, PERFORMANCE_SEQ } from "../../data/assets";
import { SPECS } from "../../data/product";
import { gsap, MQ, type Conditions } from "../../hooks/gsap";
import styles from "./Performance.module.scss";

export default function Performance() {
  const root = useRef<HTMLElement>(null);
  const intel = useRef<HTMLElement>(null);
  const seq = useRef<SequenceHandle>(null);
  const headline = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add({ all: MQ.all, mobile: MQ.mobile, reduce: MQ.reduce }, (ctx) => {
      const { mobile, reduce } = ctx.conditions as unknown as Conditions;
      const handle = seq.current!;
      const q = gsap.utils.selector(root.current!);
      const stage = q("[data-stage]")[0];
      const specs = q("[data-spec]");
      const battery = q("[data-battery]")[0];

      // parallax on the Apple Intelligence card (subtle; skipped for reduced motion)
      if (!reduce) {
        gsap.fromTo(
          intel.current!.querySelector("[data-parallax]"),
          { yPercent: -8 },
          {
            yPercent: 8,
            ease: "none",
            scrollTrigger: { trigger: intel.current, start: "top bottom", end: "bottom top", scrub: true },
          }
        );
      }

      if (reduce) {
        handle.playhead.frame = handle.count - 1;
        handle.render(true);
        return;
      }

      // headline: words light up with scroll, behind the A18 chip
      const scrubWords = buildReveal(headline.current!, "scrub", { stagger: 0.18 });

      gsap.set(specs, { autoAlpha: 0 });
      gsap.set(battery, { autoAlpha: 0 });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: mobile ? "+=440%" : "+=560%",
          pin: true,
          scrub: 1,
          anticipatePin: 1,
        },
      });

      scrubSequence(tl, handle, 0, 6.4);
      tl.fromTo(stage, { scale: 1.12 }, { scale: 1, duration: 6.4 }, 0)
        .add(scrubWords, 0.2)
        .to(headline.current, { opacity: 0, yPercent: -25, duration: 0.8 }, 2.8);

      // A18 specification, line by line
      tl.to(q("[data-specs]")[0], { autoAlpha: 1, duration: 0.01 }, 3.2);
      specs.forEach((el, i) => {
        tl.fromTo(el, { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power3.out" }, 3.2 + i * 0.3);
      });
      tl.to(specs, { autoAlpha: 0, y: -40, stagger: 0.05, duration: 0.5 }, 5.8)
        // battery
        .fromTo(battery, { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.7 }, 6.2)
        .to({}, { duration: 1.4 });
    });
    return () => mm.revert();
  }, []);

  return (
    <>
      <section ref={root} className={styles.perf} aria-labelledby="perf-title">
        <div className={styles.stage} data-stage>
          <ImageSequence ref={seq} def={PERFORMANCE_SEQ} fit="cover" label="A18 chip inside iPhone 16" />
        </div>

        <h2 ref={headline} id="perf-title" className={styles.headline}>
          Power meets possibility.
        </h2>

        <div className={styles.specs} data-specs>
          {SPECS.chip.map((s) => (
            <div key={s.label} className={styles.spec} data-spec>
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>

        <div className={styles.battery} data-battery>
          <strong>Up to 22 hours</strong>
          <span>of video playback.</span>
        </div>
      </section>

      <section ref={intel} className={styles.intel} aria-labelledby="intel-title">
        <div className={styles.intelText}>
          <TextReveal as="p" mode="mask" className={styles.eyebrow}>
            Apple Intelligence
          </TextReveal>
          <TextReveal as="h3" mode="scrub" className={styles.statement}>
            <span id="intel-title">Built for Apple Intelligence — the easy‑to‑use personal intelligence system.</span>
          </TextReveal>
          <TextReveal as="p" mode="stagger" className={styles.features}>
            Writing Tools. Genmoji. Visual intelligence with Camera Control.
          </TextReveal>
        </div>
        <div className={styles.card}>
          <img
            data-parallax
            src={IMAGES.genmoji}
            alt="Creating a Genmoji with Apple Intelligence on iPhone 16"
            loading="lazy"
            decoding="async"
          />
        </div>
      </section>
    </>
  );
}
