import { useLayoutEffect, useRef } from "react";
import { buildReveal } from "../../components/TextReveal/reveal";
import { COLOURS } from "../../data/product";
import { IMAGES } from "../../data/assets";
import { gsap, ScrollTrigger, MQ, type Conditions } from "../../hooks/gsap";
import styles from "./Design.module.scss";

const front = COLOURS[0];

const CAPTIONS = [
  "Ceramic Shield front.\nColor‑infused glass back.",
  "Advanced dual‑camera system.\n48MP Fusion.",
  "Aluminum design.\nSplash, water and dust resistant.",
  "Ultramarine. Teal. Pink.\nWhite. Black.",
];

export default function Design() {
  const root = useRef<HTMLElement>(null);
  const headline = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add({ all: MQ.all, mobile: MQ.mobile, reduce: MQ.reduce }, (ctx) => {
      const { mobile, reduce } = ctx.conditions as unknown as Conditions;
      const q = gsap.utils.selector(root.current!);
      const [A, B, C, D] = ["[data-a]", "[data-b]", "[data-c]", "[data-d]"].map((s) => q(s)[0]);
      const caps = q("[data-cap]");

      if (reduce) {
        gsap.set(root.current, { backgroundColor: "#fafafa" });
        gsap.set(headline.current, { color: "#1d1d1f" });
        gsap.set(caps[0], { autoAlpha: 1 });
        gsap.set(A, { autoAlpha: 1 });
        return;
      }

      // Headline: character-by-character as the scene arrives
      const headlineAnim = buildReveal(headline.current!, "chars", { duration: 1.4 });
      headlineAnim.pause(0);
      ScrollTrigger.create({
        trigger: root.current,
        start: "top 55%",
        onEnter: () => headlineAnim.play(),
        onLeaveBack: () => headlineAnim.pause(0),
      });

      gsap.set([A, B, C, D], { autoAlpha: 0 });
      gsap.set(caps, { autoAlpha: 0 });
      gsap.set(A, { transformOrigin: "26% 28%" });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: mobile ? "+=360%" : "+=470%",
          pin: true,
          scrub: 1,
          anticipatePin: 1,
        },
      });

      // 1 ─ Front: phone rises in behind/in front of the headline, background turns light
      tl.fromTo(A, { autoAlpha: 0, scale: 0.78, y: 80 }, { autoAlpha: 1, scale: 1, y: 0, duration: 1.1 }, 0)
        .to(root.current, { backgroundColor: "#fafafa", duration: 1.2 }, 1)
        .to(headline.current, { color: "#1d1d1f", duration: 1.2 }, 1)
        .set(caps[0], { autoAlpha: 1 }, 2.1)
        .add(buildReveal(caps[0], "lines", { duration: 0.4 }), 2.1);

      // 2 ─ Camera: headline falls away, phone zooms to the lenses, then dissolves into a close-up
      tl.to(caps[0], { autoAlpha: 0, duration: 0.3 }, 3.3)
        .to(headline.current, { scale: 1.25, opacity: 0, yPercent: -8, duration: 1.2 }, 3.3)
        .to(A, { scale: mobile ? 2.1 : 2.3, xPercent: 24, yPercent: 22, duration: 1.7 }, 3.3)
        .set(caps[1], { autoAlpha: 1 }, 4.2)
        .add(buildReveal(caps[1], "lines", { duration: 0.4 }), 4.2)
        .to(A, { autoAlpha: 0, duration: 0.5 }, 4.7)
        .fromTo(C, { autoAlpha: 0, scale: 1.12 }, { autoAlpha: 1, scale: 1, duration: 0.6 }, 4.7);

      // 3 ─ Side: close-up gives way to the side profile
      tl.to(caps[1], { autoAlpha: 0, duration: 0.3 }, 6.0)
        .to(C, { autoAlpha: 0, scale: 0.94, duration: 0.6 }, 6.0)
        .fromTo(B, { autoAlpha: 0, scale: 0.9, y: 60 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.8 }, 6.2)
        .set(caps[2], { autoAlpha: 1 }, 6.7)
        .add(buildReveal(caps[2], "lines", { duration: 0.4 }), 6.7);

      // 4 ─ Return to a beautiful product angle
      tl.to(caps[2], { autoAlpha: 0, duration: 0.3 }, 8.0)
        .to(B, { autoAlpha: 0, y: -60, duration: 0.6 }, 8.0)
        .fromTo(D, { autoAlpha: 0, scale: 0.92 }, { autoAlpha: 1, scale: 1, duration: 0.9 }, 8.2)
        .set(caps[3], { autoAlpha: 1 }, 8.7)
        .add(buildReveal(caps[3], "lines", { duration: 0.4 }), 8.7)
        .to({}, { duration: 1 }, 9.2); // hold
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className={styles.design} aria-labelledby="design-title">
      <h2 ref={headline} id="design-title" className={styles.headline}>
        <span>Designed</span> <span>to stand</span> <span>out.</span>
      </h2>

      <div className={styles.layer} data-a>
        <img src={front.image} alt="iPhone 16 in ultramarine, back and front" className={styles.phone} />
      </div>
      <div className={`${styles.layer} ${styles.multiply}`} data-c>
        <img
          src={front.cameraCloseup.replace("closeup", "corner")}
          alt="Close-up of the iPhone 16 dual-camera system"
          className={styles.wide}
        />
      </div>
      <div className={styles.layer} data-b>
        <img src={IMAGES.sideAngle} alt="iPhone 16 side profile" className={styles.tall} />
      </div>
      <div className={styles.layer} data-d>
        <img src={IMAGES.finishLineup} alt="iPhone 16 in all five finishes" className={styles.lineup} />
      </div>

      <div className={styles.captions}>
        {CAPTIONS.map((c) => (
          <p key={c} data-cap className={styles.caption}>
            {c.split("\n").map((l, i) => (
              <span key={i}>{l}</span>
            ))}
          </p>
        ))}
      </div>
    </section>
  );
}
