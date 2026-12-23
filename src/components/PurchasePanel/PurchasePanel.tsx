import { useState } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { PRODUCT, STORAGE, type ColourId, type Storage } from "../../data/product";
import ProductSelector from "../ProductSelector/ProductSelector";
import styles from "./PurchasePanel.module.scss";

interface Props {
  colour: ColourId;
  onColour: (id: ColourId) => void;
}

const HIGHLIGHTS = ["A18 chip", "48MP Fusion camera", "Camera Control", "Up to 22 hours video playback"];

export default function PurchasePanel({ colour, onColour }: Props) {
  const [storage, setStorage] = useState<Storage>("128GB");

  return (
    <div className={styles.panel}>
      <p className={styles.eyebrow}>Buy</p>
      <h2 className={styles.name} data-buy-name>
        iPhone 16
      </h2>
      <p className={styles.price} data-buy-item>
        From <strong>{PRODUCT.startingPrice}</strong>
      </p>

      <div className={styles.group} data-buy-item>
        <p className={styles.groupTitle}>Colour</p>
        <ProductSelector value={colour} onChange={onColour} showLabel={false} />
      </div>

      <div className={styles.group} data-buy-item>
        <p className={styles.groupTitle}>Storage</p>
        <div className={styles.storage} role="radiogroup" aria-label="Storage">
          {STORAGE.map((s) => (
            <button
              key={s}
              role="radio"
              aria-checked={s === storage}
              className={`${styles.chip} ${s === storage ? styles.chipOn : ""}`}
              onClick={() => setStorage(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <ul className={styles.list} data-buy-item>
        {HIGHLIGHTS.map((h) => (
          <li key={h}>
            <Check size={16} strokeWidth={2.5} /> {h}
          </li>
        ))}
      </ul>

      <div className={styles.cta} data-buy-item>
        <a className={styles.button} href={PRODUCT.buyUrl} target="_blank" rel="noopener noreferrer">
          Buy iPhone 16 <ArrowUpRight size={18} strokeWidth={2.4} />
        </a>
        <p className={styles.note}>{PRODUCT.priceNote}</p>
      </div>
    </div>
  );
}
