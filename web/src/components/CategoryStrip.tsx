import { Link } from "react-router-dom";
import type { Product } from "../api/client";
import { categoryName, useI18n } from "../i18n";
import { ItemArt } from "./ItemArt";

const SHELVES = [
  { name: "Kitchen", blurb: "Cast iron, carbon steel" },
  { name: "Desk", blurb: "Felt, brass, cedar" },
  { name: "Bags", blurb: "Waxed canvas, leather" },
  { name: "Outdoors", blurb: "Wool, ash, enamel" },
];

export function CategoryStrip({ items = [] }: { items?: Product[] }) {
  const { t, locale } = useI18n();

  return (
    <section className="category-strip" aria-labelledby="shelves-title">
      <div className="section-head">
        <h2 id="shelves-title">{t("Shop by shelf")}</h2>
        <Link className="section-link" to="/#shop">
          {t("All eighteen pieces")}
        </Link>
      </div>
      <ul className="shelf-grid">
        {SHELVES.map(({ name, blurb }) => {
          const piece = items.find((item) => item.category === name && item.art);
          return (
            <li key={name}>
              <Link className="shelf-card" to={`/shelf/${name}`}>
                <span className="shelf-art" aria-hidden="true">
                  {piece?.art ? <ItemArt art={piece.art} /> : null}
                </span>
                <span className="shelf-name">{categoryName(name, locale)}</span>
                <span className="shelf-blurb">{t(blurb)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
