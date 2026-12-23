import { useEffect, useRef } from "react";
import { gsap } from "../../hooks/gsap";
import { COLOURS, type ColourId } from "../../data/product";
import styles from "./ProductImage.module.scss";

interface Props {
  colour: ColourId;
  className?: string;
}

/** Stack of real iPhone 16 product photos (one per finish) that cross-fade when the colour changes. */
export default function ProductImage({ colour, className = "" }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useEffect(() => {
    const imgs = root.current?.querySelectorAll<HTMLImageElement>("img");
    if (!imgs) return;
    const instant = first.current;
    first.current = false;
    imgs.forEach((im) => {
      const on = im.dataset.id === colour;
      gsap.to(im, {
        autoAlpha: on ? 1 : 0,
        scale: on ? 1 : 0.93,
        yPercent: on ? 0 : 4,
        duration: instant ? 0 : 0.8,
        ease: "power3.out",
        overwrite: true,
      });
    });
  }, [colour]);

  return (
    <div ref={root} className={`${styles.wrap} ${className}`}>
      {COLOURS.map((c) => (
        <img
          key={c.id}
          data-id={c.id}
          src={c.image}
          alt={`iPhone 16 in ${c.name}`}
          className={styles.img}
          draggable={false}
          loading="lazy"
          decoding="async"
        />
      ))}
    </div>
  );
}
