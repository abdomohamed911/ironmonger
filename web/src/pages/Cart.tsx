import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { variantLabel } from "../lib/cart";
import { itemName, useDocTitle, useI18n } from "../i18n";

export function Cart() {
  const { lines, total, setQuantity, remove, keyFor } = useCart();
  const navigate = useNavigate();
  const { t, locale, money } = useI18n();
  useDocTitle("Cart");

  if (lines.length === 0) {
    return (
      <section className="page-narrow">
        <h1>{t("Cart")}</h1>
        <p className="notice">{t("Your cart is empty.")}</p>
        <Link to="/">{t("Browse the catalogue")}</Link>
      </section>
    );
  }

  return (
    <section className="page">
      <h1>{t("Cart")}</h1>
      <ul className="cart-list">
        {lines.map((line) => {
          const key = keyFor(line);
          const name = itemName(line.slug, locale, line.name);
          return (
            <li className="cart-row" key={key}>
              <div className="cart-item">
                <Link to={`/product/${line.slug}`}>{name}</Link>
                <p className="cart-meta">
                  {variantLabel(line) ? `${variantLabel(line)} · ` : ""}
                  {t("{price} each", { price: money(line.unitPrice) })}
                </p>
              </div>
              <div className="cart-qty">
                <label className="label" htmlFor={`qty-${key}`}>
                  {t("Quantity")}
                </label>
                <div className="qty-stepper">
                  <button
                    type="button"
                    className="qty-step"
                    aria-label={t("Decrease quantity of {name}", { name })}
                    disabled={line.quantity <= 1}
                    onClick={() => setQuantity(key, Math.max(1, line.quantity - 1))}
                  >
                    −
                  </button>
                  <input
                    id={`qty-${key}`}
                    type="number"
                    min={1}
                    inputMode="numeric"
                    value={line.quantity}
                    onChange={(event) => setQuantity(key, Math.max(1, Number(event.target.value) || 1))}
                  />
                  <button
                    type="button"
                    className="qty-step"
                    aria-label={t("Increase quantity of {name}", { name })}
                    onClick={() => setQuantity(key, line.quantity + 1)}
                  >
                    +
                  </button>
                </div>
              </div>
              <p className="cart-line-total">{money(line.unitPrice * line.quantity)}</p>
              <button type="button" className="btn btn-quiet" onClick={() => remove(key)}>
                {t("Remove")}
                <span className="sr-only"> {name}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="cart-summary">
        <div>
          <p className="cart-summary-label">{t("Subtotal")}</p>
          <p className="cart-total">{money(total)}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => navigate("/checkout")}>
          {t("Continue to checkout")}
        </button>
      </div>
    </section>
  );
}
