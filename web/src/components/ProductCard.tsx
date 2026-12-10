import { Link } from "react-router-dom";
import type { Product } from "../api/client";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { itemText, useI18n } from "../i18n";
import { HeartIcon, PlusIcon } from "./icons";
import { RENDERS } from "../data/renders";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const { t, locale, money } = useI18n();
  const saved = has(product._id);
  const soldOut = product.stock <= 0;
  const was = product.compareAtPrice && product.compareAtPrice > product.price ? product.compareAtPrice : null;
  const off = was ? Math.round(((was - product.price) / was) * 100) : null;
  const text = itemText(product.slug, locale, product);

  const badgeLabel =
    product.badge === "bestseller"
      ? t("Bestseller")
      : product.badge === "new"
        ? t("New in")
        : product.badge === "sale"
          ? t("On offer")
          : product.badge === "low-stock"
            ? t("Low stock")
            : product.badge;

  return (
    <article className="card">
      <div className="card-media">
        <Link className="card-art" to={`/product/${product.slug}`} tabIndex={-1} aria-hidden="true">
          {product.art ? <img src={RENDERS[product.art]} alt="" loading={priority ? "eager" : "lazy"} /> : <img src={product.imageUrl} alt="" loading={priority ? "eager" : "lazy"} />}
        </Link>
        {off ? <span className="card-flag card-flag-off mono">-{off}%</span> : null}
        {product.badge ? <span className="card-flag card-flag-badge">{badgeLabel}</span> : null}
        <button
          type="button"
          className={saved ? "card-wish is-on" : "card-wish"}
          aria-pressed={saved}
          aria-label={saved ? t("Remove {name} from saved items", { name: text.name }) : t("Save {name}", { name: text.name })}
          onClick={() => toggle(product)}
        >
          <HeartIcon size={18} filled={saved} />
        </button>
      </div>

      <div className="card-body">
        <h3 className="card-name">
          <Link to={`/product/${product.slug}`}>{text.name}</Link>
        </h3>

        <div className="card-buy">
          <p className="card-price mono">
            {money(product.price)}
            {was ? <span className="price-was">{money(was)}</span> : null}
          </p>
          <button
            type="button"
            className="card-quick"
            disabled={soldOut}
            onClick={() => add(product)}
            aria-label={
              soldOut
                ? t("{name} is sold out", { name: text.name })
                : t("Add {name} to cart", { name: text.name })
            }
          >
            <PlusIcon />
          </button>
        </div>
      </div>
    </article>
  );
}
