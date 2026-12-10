import { Link } from "react-router-dom";
import { useI18n } from "../i18n";
import { ArrowIcon } from "./icons";
import { PHOTOS } from "../data/photos";

interface Tile {
  eyebrow: string;
  title: string;
  copy: string;
  cta: string;
  to: string;
  art: "skillet" | "knife";
}

const TILES: Tile[] = [
  {
    eyebrow: "Made to be mended",
    title: "Free repairs, for as long as you own it",
    copy: "Send anything back and it comes home fixed. Handles unscrew, seams restitch, blades grind back.",
    cta: "Read the repair promise",
    to: "/product/carbon-steel-chef-knife",
    art: "knife",
  },
  {
    eyebrow: "Winter shelf",
    title: "Cast iron, seasoned before it ships",
    copy: "One-piece skillets machined flat and seasoned with flaxseed oil. Oven safe to 260°C.",
    cta: "Shop the No. 4 skillet",
    to: "/product/no-4-cast-iron-skillet",
    art: "skillet",
  },
];

export function TwoUpBanner() {
  const { t } = useI18n();

  return (
    <section className="two-up reveal" aria-label={t("Two stories from the workshop")}>
      {TILES.map((tile) => (
        <Link className="two-up-tile" key={tile.to} to={tile.to}>
          <span className="two-up-art" aria-hidden="true">
            <img src={PHOTOS[tile.art]} alt="" loading="lazy" width={900} height={1125} />
          </span>
          <span className="two-up-copy">
            <span className="two-up-eyebrow">{t(tile.eyebrow)}</span>
            <span className="two-up-title">{t(tile.title)}</span>
            <span className="two-up-line">{t(tile.copy)}</span>
            <span className="two-up-cta">
              {t(tile.cta)}
              <ArrowIcon size={14} />
            </span>
          </span>
        </Link>
      ))}
    </section>
  );
}
