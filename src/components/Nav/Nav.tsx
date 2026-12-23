import { PRODUCT } from "../../data/product";
import styles from "./Nav.module.scss";

export default function Nav() {
  return (
    <header className={styles.nav}>
      <a className={styles.title} href="#top" aria-label="iPhone 16 – back to top">
        iPhone 16
      </a>
      <a className={styles.buy} href="#buy">
        Buy
      </a>
      <span className="sr-only" hidden>
        {PRODUCT.name}
      </span>
    </header>
  );
}
