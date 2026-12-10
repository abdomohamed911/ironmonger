import { Link } from "react-router-dom";
import { RENDERS } from "../data/renders";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { categoryName, itemName, useDocTitle, useI18n } from "../i18n";

export function Wishlist() {
  const { items, remove, clear } = useWishlist();
  const { add } = useCart();
  const { t, locale, money } = useI18n();
  useDocTitle("Saved items");

  if (items.length === 0) {
    return (
      <section className="page-narrow">
        <h1>{t("Saved items")}</h1>
        <p className="notice">{t("Nothing saved yet. Use Save on any item to keep it here.")}</p>
        <Link to="/">{t("Browse the catalogue")}</Link>
      </section>
    );
  }

  return (
    <section className="page">
      <div className="section-head">
        <h1>{t("Saved items")}</h1>
        <button type="button" className="btn btn-quiet" onClick={clear}>
          {t("Clear all")}
        </button>
      </div>
      <ul className="wishlist">
        {items.map((item) => (
          <li className="wish-row" key={item._id}>
            <Link className="wish-art" to={`/product/${item.slug}`} tabIndex={-1} aria-hidden="true">
              {item.art ? <img src={RENDERS[item.art]} alt="" loading="lazy" /> : <img src={item.imageUrl} alt="" loading="lazy" />}
            </Link>
            <div className="wish-body">
              <p className="card-category">{categoryName(item.category, locale)}</p>
              <h2 className="wish-name">
                <Link to={`/product/${item.slug}`}>{itemName(item.slug, locale, item.name)}</Link>
              </h2>
              <p className="mono">{money(item.price)}</p>
            </div>
            <div className="wish-actions">
              <button type="button" className="btn btn-primary" disabled={item.stock <= 0} onClick={() => add(item)}>
                {item.stock <= 0 ? t("Sold out") : t("Add to cart")}
              </button>
              <button type="button" className="btn btn-quiet" onClick={() => remove(item._id)}>
                {t("Remove")}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
