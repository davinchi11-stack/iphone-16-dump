import { useLayoutEffect, useRef } from "react";
import ProductImage from "../../components/ProductImage/ProductImage";
import PurchasePanel from "../../components/PurchasePanel/PurchasePanel";
import { buildReveal } from "../../components/TextReveal/reveal";
import { COLOURS, type ColourId } from "../../data/product";
import { gsap, MQ, type Conditions } from "../../hooks/gsap";
import styles from "./Purchase.module.scss";

interface Props {
  colour: ColourId;
  onColour: (id: ColourId) => void;
}

export default function Purchase({ colour, onColour }: Props) {
  const root = useRef<HTMLElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const current = COLOURS.find((c) => c.id === colour)!;

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add({ all: MQ.all, mobile: MQ.mobile, reduce: MQ.reduce }, (ctx) => {
      const { reduce } = ctx.conditions as unknown as Conditions;
      if (reduce) return;
      const q = gsap.utils.selector(root.current!);

      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: "top 62%", toggleActions: "play none none reverse" },
      });
      tl.from(media.current, { opacity: 0, scale: 0.9, y: 60, duration: 1.2, ease: "power3.out" }, 0)
        .add(buildReveal(q("[data-buy-name]")[0], "mask", { duration: 1 }), 0.15)
        .from(q("[data-buy-item]"), { opacity: 0, y: 36, stagger: 0.12, duration: 0.9, ease: "power3.out" }, 0.35);

      // gentle parallax on the product
      gsap.fromTo(
        media.current,
        { yPercent: 6 },
        {
          yPercent: -6,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
        }
      );
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} id="buy" className={styles.purchase} aria-label="Buy iPhone 16">
      <div ref={media} className={styles.media}>
        <ProductImage colour={colour} />
        <p className={styles.caption}>iPhone 16 in {current.name}</p>
      </div>
      <PurchasePanel colour={colour} onColour={onColour} />
    </section>
  );
}
