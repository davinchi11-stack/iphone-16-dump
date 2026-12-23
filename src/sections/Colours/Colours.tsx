import { useLayoutEffect, useRef } from "react";
import ProductImage from "../../components/ProductImage/ProductImage";
import ProductSelector from "../../components/ProductSelector/ProductSelector";
import { buildReveal } from "../../components/TextReveal/reveal";
import { COLOURS, type ColourId } from "../../data/product";
import { gsap, ScrollTrigger, MQ, type Conditions } from "../../hooks/gsap";
import styles from "./Colours.module.scss";

interface Props {
  colour: ColourId;
  onColour: (id: ColourId) => void;
}

export default function Colours({ colour, onColour }: Props) {
  const root = useRef<HTMLElement>(null);
  const headline = useRef<HTMLHeadingElement>(null);
  const product = useRef<HTMLDivElement>(null);

  // animated stage tint follows the selected finish
  useLayoutEffect(() => {
    const c = COLOURS.find((x) => x.id === colour)!;
    gsap.to(root.current, { backgroundColor: c.tint, duration: 0.9, ease: "power2.out" });
  }, [colour]);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add({ all: MQ.all, mobile: MQ.mobile, reduce: MQ.reduce }, (ctx) => {
      const { reduce } = ctx.conditions as unknown as Conditions;
      if (reduce) return;

      // masked, line-by-line headline
      const anim = buildReveal(headline.current!, "lines", { duration: 1.1 });
      anim.pause(0);
      ScrollTrigger.create({
        trigger: root.current,
        start: "top 65%",
        onEnter: () => anim.play(),
        onLeaveBack: () => anim.pause(0),
      });

      // scroll-controlled zoom + parallax on the product
      gsap.fromTo(
        product.current,
        { scale: 0.72, yPercent: 12 },
        {
          scale: 1,
          yPercent: 0,
          ease: "none",
          scrollTrigger: { trigger: product.current, start: "top 95%", end: "top 35%", scrub: 1 },
        }
      );
      gsap.to(".sel", {
        autoAlpha: 1,
        y: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: { trigger: product.current, start: "top 55%" },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className={styles.colours} aria-labelledby="colours-title">
      <h2 ref={headline} id="colours-title" className={styles.headline}>
        Your colour. <br />
        Your iPhone.
      </h2>

      <div ref={product} className={styles.product}>
        <ProductImage colour={colour} />
      </div>

      <div className={`${styles.selector} sel`}>
        <ProductSelector value={colour} onChange={onColour} size="lg" />
      </div>
    </section>
  );
}
