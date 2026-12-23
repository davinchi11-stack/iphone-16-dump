import { useLayoutEffect, useRef } from "react";
import { gsap, SplitText } from "../../hooks/gsap";
import { COLOURS, type ColourId } from "../../data/product";
import styles from "./ProductSelector.module.scss";

interface Props {
  value: ColourId;
  onChange: (id: ColourId) => void;
  /** show the animated colour name above the swatches */
  showLabel?: boolean;
  size?: "md" | "lg";
  dark?: boolean;
}

export default function ProductSelector({ value, onChange, showLabel = true, size = "md", dark }: Props) {
  const label = useRef<HTMLSpanElement>(null);
  const mounted = useRef(false);
  const current = COLOURS.find((c) => c.id === value)!;

  useLayoutEffect(() => {
    const el = label.current;
    if (!el || !showLabel) return;
    const skip = !mounted.current;
    mounted.current = true;
    if (skip) return;
    const split = SplitText.create(el, { type: "chars", mask: "chars" });
    const tween = gsap.from(split.chars, {
      yPercent: 110,
      duration: 0.7,
      stagger: 0.025,
      ease: "expo.out",
      onComplete: () => split.revert(),
    });
    return () => {
      tween.kill();
      split.revert();
    };
  }, [value, showLabel]);

  const onKey = (e: React.KeyboardEvent) => {
    const i = COLOURS.findIndex((c) => c.id === value);
    if (e.key === "ArrowRight" || e.key === "ArrowDown") onChange(COLOURS[(i + 1) % COLOURS.length].id);
    if (e.key === "ArrowLeft" || e.key === "ArrowUp")
      onChange(COLOURS[(i - 1 + COLOURS.length) % COLOURS.length].id);
  };

  return (
    <div className={`${styles.root} ${dark ? styles.dark : ""}`}>
      {showLabel && (
        <p className={`${styles.label} ${size === "lg" ? styles.labelLg : ""}`} aria-live="polite">
          <span ref={label} key={value}>
            {current.name}
          </span>
        </p>
      )}
      <div className={styles.swatches} role="radiogroup" aria-label="iPhone 16 colour" onKeyDown={onKey}>
        {COLOURS.map((c) => (
          <button
            key={c.id}
            role="radio"
            aria-checked={c.id === value}
            aria-label={c.name}
            tabIndex={c.id === value ? 0 : -1}
            className={`${styles.swatch} ${c.id === value ? styles.active : ""} ${
              size === "lg" ? styles.lg : ""
            }`}
            onClick={() => onChange(c.id)}
          >
            <span className={styles.dot} style={{ backgroundImage: `url(${c.swatch})` }} />
          </button>
        ))}
      </div>
    </div>
  );
}
