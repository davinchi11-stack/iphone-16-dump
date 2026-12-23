import { useLayoutEffect, useRef } from "react";
import ImageSequence, { scrubSequence, type SequenceHandle } from "../../components/ImageSequence/ImageSequence";
import { buildReveal } from "../../components/TextReveal/reveal";
import { CAMERA_SEQ, IMAGES } from "../../data/assets";
import { gsap, ScrollTrigger, MQ, type Conditions } from "../../hooks/gsap";
import styles from "./Camera.module.scss";

const BEATS = [
  { title: "48MP Fusion camera.", body: "Super‑high‑resolution photos at 24MP and 48MP." },
  { title: "Camera Control.", body: "Slide your finger to zoom." },
  { title: "4× optical zoom range.", body: "Get closer without losing the detail." },
];

const PHOTOS = [
  { src: IMAGES.fusion2, label: "48MP Fusion", alt: "Portrait shot on iPhone 16 Fusion camera" },
  { src: IMAGES.ultraWide1, label: "12MP Ultra Wide", alt: "Ultra Wide photograph shot on iPhone 16" },
  { src: IMAGES.macro, label: "Macro photography", alt: "Macro photograph of a tree frog shot on iPhone 16" },
];

export default function Camera() {
  const root = useRef<HTMLElement>(null);
  const seq = useRef<SequenceHandle>(null);
  const headline = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add({ all: MQ.all, mobile: MQ.mobile, reduce: MQ.reduce }, (ctx) => {
      const { mobile, reduce } = ctx.conditions as unknown as Conditions;
      const handle = seq.current!;
      const q = gsap.utils.selector(root.current!);
      const stage = q("[data-stage]")[0];
      const beats = q("[data-beat]");
      const photos = q("[data-photo]");
      const shade = q("[data-shade]")[0];

      if (reduce) {
        handle.playhead.frame = 0;
        handle.render(true);
        return;
      }

      const headlineAnim = buildReveal(headline.current!, "lines", { duration: 1.1 });
      headlineAnim.pause(0);
      ScrollTrigger.create({
        trigger: root.current,
        start: "top 60%",
        onEnter: () => headlineAnim.play(),
        onLeaveBack: () => headlineAnim.pause(0),
      });

      gsap.set(beats, { autoAlpha: 0 });
      gsap.set(photos, { clipPath: "inset(100% 0% 0% 0%)" });
      gsap.set(q("[data-photo] img"), { scale: 1.25 });
      gsap.set(q("[data-photo] figcaption"), { autoAlpha: 0 });
      gsap.set(shade, { autoAlpha: 0 });
      gsap.set(stage, { transformOrigin: mobile ? "68% 36%" : "70% 34%" });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: mobile ? "+=560%" : "+=780%",
          pin: true,
          scrub: 1,
          anticipatePin: 1,
        },
      });

      // Phase A — the real Apple Camera Control animation, scrubbed frame by frame
      scrubSequence(tl, handle, 0, 8.2);

      // zoom into the lens while the phone is held…
      tl.fromTo(stage, { scale: 1 }, { scale: mobile ? 1.7 : 1.9, duration: 1.2 }, 0)
        .to(headline.current, { yPercent: -40, opacity: 0, duration: 0.8 }, 0.5)
        // …then pull back as the story moves to Camera Control
        .to(stage, { scale: 1, duration: 1.0 }, 1.4);

      beats.forEach((beat, i) => {
        const at = [0.9, 3.1, 5.7][i];
        const out = at + (i === 2 ? 2.2 : 1.9);
        tl.set(beat, { autoAlpha: 1 }, at)
          .add(buildReveal(beat.querySelector("h3")!, i === 1 ? "chars" : "lines", { duration: 0.5 }), at)
          .add(buildReveal(beat.querySelector("p")!, "words", { duration: 0.4, stagger: 0.04 }), at + 0.2)
          .to(beat, { autoAlpha: 0, y: -30, duration: 0.3 }, out);
      });
      tl.to(stage, { scale: 1.12, duration: 3 }, 5.2);

      // Phase B — into full-screen photographs, each wiped in over the last
      tl.to(shade, { autoAlpha: 1, duration: 0.3 }, 8.6);
      photos.forEach((p, i) => {
        const at = 8.4 + i * 1.5;
        tl.to(p, { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "power2.inOut" }, at)
          .to(p.querySelector("img"), { scale: 1, duration: 1.8 }, at)
          .to(p.querySelector("figcaption"), { autoAlpha: 1, y: 0, duration: 0.4 }, at + 0.7);
        if (i < PHOTOS.length - 1) {
          tl.to(p.querySelector("figcaption"), { autoAlpha: 0, duration: 0.25 }, at + 1.25);
        }
      });
      tl.to({}, { duration: 0.8 });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className={styles.camera} aria-labelledby="camera-title">
      <div className={styles.stage} data-stage>
        <ImageSequence ref={seq} def={CAMERA_SEQ} fit="cover" label="iPhone 16 Camera Control animation" />
      </div>

      <h2 ref={headline} id="camera-title" className={styles.headline}>
        Memories, in more detail.
      </h2>

      {BEATS.map((b) => (
        <div key={b.title} className={styles.beat} data-beat>
          <h3>{b.title}</h3>
          <p>{b.body}</p>
        </div>
      ))}

      <div className={styles.shade} data-shade />
      {PHOTOS.map((p) => (
        <figure key={p.src} className={styles.photo} data-photo>
          <img src={p.src} alt={p.alt} loading="lazy" decoding="async" />
          <figcaption>
            <span>Shot on iPhone 16</span>
            {p.label}
          </figcaption>
        </figure>
      ))}
    </section>
  );
}
