import { useLayoutEffect, useRef } from "react";
import { buildReveal } from "../../components/TextReveal/reveal";
import { IMAGES } from "../../data/assets";
import { SPECS } from "../../data/product";
import { gsap, ScrollTrigger, MQ, type Conditions } from "../../hooks/gsap";
import styles from "./Display.module.scss";

const STRIP = [
  { src: IMAGES.genmoji, ratio: 1306 / 1828, alt: "Genmoji creation on the iPhone 16 display" },
  { src: IMAGES.photographicStyles, ratio: 1306 / 1828, alt: "Photographic Styles on the iPhone 16 display" },
  { src: IMAGES.cameraControl1, ratio: 1, alt: "Camera app on iPhone 16, held in hand" },
  { src: IMAGES.cameraControl2, ratio: 1, alt: "Portrait framing on the iPhone 16 display" },
];

export default function Display() {
  const root = useRef<HTMLElement>(null);
  const headline = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add({ all: MQ.all, mobile: MQ.mobile, reduce: MQ.reduce }, (ctx) => {
      const { mobile, reduce } = ctx.conditions as unknown as Conditions;
      const q = gsap.utils.selector(root.current!);
      const mask = q("[data-mask]")[0];
      const maskImg = q("[data-mask-img]")[0];
      const lead = q("[data-lead]")[0];
      const statsWrap = q("[data-stats]")[0];
      const stats = q("[data-stat]");
      const strip = q("[data-strip]")[0];
      const counters = q<HTMLElement>("[data-count]");

      if (reduce) {
        gsap.set(mask, { clipPath: "inset(0% 0% 0% 0% round 0px)" });
        gsap.set(headline.current, { opacity: 0 });
        return;
      }

      const headlineAnim = buildReveal(headline.current!, "words", { duration: 1 });
      headlineAnim.pause(0);
      ScrollTrigger.create({
        trigger: root.current,
        start: "top 60%",
        onEnter: () => headlineAnim.play(),
        onLeaveBack: () => headlineAnim.pause(0),
      });

      const inset = mobile ? "inset(30% 12% 30% 12% round 28px)" : "inset(30% 30% 26% 30% round 36px)";
      gsap.set(mask, { clipPath: inset });
      gsap.set(maskImg, { scale: 1.55, transformOrigin: "50% 28%" });
      gsap.set(statsWrap, { autoAlpha: 0 });
      gsap.set(strip, { autoAlpha: 0, xPercent: 0 });
      gsap.set(lead, { autoAlpha: 0 });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: mobile ? "+=400%" : "+=520%",
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // 1 ─ masked reveal: the display photograph expands to full-bleed while the zoom settles
      tl.to(mask, { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 2.2 }, 0)
        .to(maskImg, { scale: 1, duration: 2.2 }, 0)
        .to(headline.current, { yPercent: -60, opacity: 0, duration: 1.1 }, 1.3)
        // 2 ─ scroll-controlled zoom into the screens
        .to(maskImg, { scale: mobile ? 1.5 : 1.28, duration: 2.2 }, 2.4)
        .to(lead, { autoAlpha: 1, duration: 0.01 }, 2.6)
        .add(buildReveal(lead.querySelector("h3")!, "lines", { duration: 0.4 }), 2.6)
        .add(buildReveal(lead.querySelector("p")!, "words", { duration: 0.4, stagger: 0.03 }), 3.0)
        // 3 ─ the image wipes away; the numbers take over
        .to(lead, { autoAlpha: 0, duration: 0.3 }, 4.5)
        .to(mask, { clipPath: "inset(0% 0% 100% 0% round 0px)", duration: 1.1 }, 4.7)
        .to(statsWrap, { autoAlpha: 1, duration: 0.01 }, 5.2);

      stats.forEach((el, i) => {
        tl.fromTo(
          el,
          { autoAlpha: 0, y: 70, scale: 0.94 },
          { autoAlpha: 1, y: 0, scale: 1, duration: 0.6 },
          5.2 + i * 0.35
        );
      });
      counters.forEach((el, i) => {
        const target = Number(el.dataset.count);
        const obj = { v: 0 };
        tl.to(
          obj,
          {
            v: target,
            duration: 1.2,
            snap: { v: 1 },
            onUpdate: () => {
              el.textContent = Math.round(obj.v).toLocaleString("en-US");
            },
          },
          5.3 + i * 0.35
        );
      });

      // 4 ─ horizontal movement through real display photographs
      tl.to(statsWrap, { autoAlpha: 0, y: -60, duration: 0.8 }, 7.6)
        .to(strip, { autoAlpha: 1, duration: 0.01 }, 8.0)
        .fromTo(
          strip,
          { x: () => window.innerWidth * 0.55 },
          { x: () => -(strip as HTMLElement).scrollWidth + window.innerWidth * 0.45, duration: 3 },
          8.0
        )
        .to({}, { duration: 0.4 });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className={styles.display} aria-labelledby="display-title">
      <h2 ref={headline} id="display-title" className={styles.headline}>
        Brilliant in every way.
      </h2>

      <div className={styles.mask} data-mask>
        <img
          src={IMAGES.appleIntelligence}
          alt="Five iPhone 16 displays showing Apple Intelligence features"
          className={styles.maskImg}
          data-mask-img
        />
      </div>

      <div className={styles.lead} data-lead>
        <h3>6.1‑inch Super Retina XDR.</h3>
        <p>An all‑screen OLED display with Dynamic Island, True Tone and wide colour (P3).</p>
      </div>

      <div className={styles.stats} data-stats>
        {SPECS.display.map((s, i) => (
          <div key={s.label} className={styles.stat} data-stat>
            <div className={styles.value}>
              {i === 1 || i === 2 ? (
                <>
                  <span data-count={i === 1 ? 2000 : 460}>0</span>
                  <small>{"unit" in s ? s.unit : ""}</small>
                </>
              ) : (
                s.value
              )}
            </div>
            <p className={styles.label}>{s.label}</p>
          </div>
        ))}
      </div>

      <div className={styles.strip} data-strip>
        {STRIP.map((s) => (
          <img key={s.src} src={s.src} alt={s.alt} draggable={false} style={{ aspectRatio: s.ratio }} />
        ))}
      </div>
    </section>
  );
}
