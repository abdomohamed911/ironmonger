import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, type Order, type ShippingAddress } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { variantLabel } from "../lib/cart";
import { itemName, useDocTitle, useI18n } from "../i18n";

/** Fictional values: no payment is taken and nothing ships. The card never leaves this browser. */
const demoAddress: ShippingAddress = {
  line1: "1 Example Street",
  city: "Testville",
  country: "Demoland",
  postalCode: "00000",
};

interface CardDetails {
  name: string;
  number: string;
  expiry: string;
  cvc: string;
}

const testCard: CardDetails = { name: "A. Shopper", number: "4242 4242 4242 4242", expiry: "12/29", cvc: "123" };

type Step = "address" | "payment" | "review";

const steps: { id: Step; label: string }[] = [
  { id: "address", label: "Address" },
  { id: "payment", label: "Payment" },
  { id: "review", label: "Review" },
];

function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

function formatCardNumber(value: string): string {
  return digitsOnly(value).slice(0, 19).replace(/(.{4})/g, "$1 ").trim();
}

function formatExpiry(value: string): string {
  const digits = digitsOnly(value).slice(0, 4);
  return digits.length <= 2 ? digits : `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function Checkout() {
  const { lines, total, clear, keyFor } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { t, locale, money } = useI18n();
  const [step, setStep] = useState<Step>("address");
  const [address, setAddress] = useState<ShippingAddress>(demoAddress);
  const [card, setCard] = useState<CardDetails>(testCard);
  const [error, setError] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  useDocTitle("Checkout");

  const stepIndex = steps.findIndex((entry) => entry.id === step);

  if (order) {
    return (
      <section className="page-narrow">
        <p className="eyebrow">{t("Order confirmed")}</p>
        <h1>{t("Thank you")}</h1>
        <p className="notice">
          {t("Order {id} for {total} is {status}. A receipt would go to the address on the account.", {
            id: order.id,
            total: money(order.total),
            status: order.status,
          })}
        </p>
        <p className="notice">
          {t("Shipping to {line1}, {city}, {country} {postalCode}.", {
            line1: address.line1,
            city: address.city,
            country: address.country,
            postalCode: address.postalCode,
          })}
        </p>
        <div className="hero-actions">
          <Link className="btn btn-primary" to="/orders">
            {t("See your orders")}
          </Link>
          <Link className="btn btn-quiet" to="/">
            {t("Keep shopping")}
          </Link>
        </div>
      </section>
    );
  }

  if (lines.length === 0) {
    return (
      <section className="page-narrow">
        <h1>{t("Checkout")}</h1>
        <p className="notice">{t("There is nothing to check out.")}</p>
        <Link to="/">{t("Browse the catalogue")}</Link>
      </section>
    );
  }

  function addressComplete(): boolean {
    return Boolean(address.line1.trim() && address.city.trim() && address.country.trim() && address.postalCode.trim());
  }

  function cardComplete(): boolean {
    const number = digitsOnly(card.number);
    const [month, year] = card.expiry.split("/");
    const monthOk = Number(month) >= 1 && Number(month) <= 12;
    return (
      card.name.trim().length > 1 &&
      number.length >= 13 &&
      number.length <= 19 &&
      monthOk &&
      (year ?? "").length === 2 &&
      /^\d{3,4}$/.test(card.cvc)
    );
  }

  function goNext() {
    setError(null);
    if (step === "address" && !addressComplete()) {
      setError(t("Fill in the street address, city, country and postal code before continuing."));
      return;
    }
    if (step === "payment" && !cardComplete()) {
      setError(t("Check the card details: name, 13 to 19 digits, MM/YY expiry and a 3 or 4 digit code."));
      return;
    }
    const next = steps[stepIndex + 1];
    if (next) setStep(next.id);
  }

  function goBack() {
    setError(null);
    const previous = steps[stepIndex - 1];
    if (previous) setStep(previous.id);
    else navigate("/cart");
  }

  async function placeOrder() {
    // The address and payment steps are open to anyone; the account is only
    // needed to place the order, so a visitor signs in with the cart in hand.
    if (!user) {
      navigate("/login?next=/checkout");
      return;
    }
    setPlacing(true);
    setError(null);
    try {
      const result = await api.createOrder(
        lines.map((line) => ({
          productId: line.productId,
          quantity: line.quantity,
          colour: line.colour,
          size: line.size,
        })),
        address,
      );
      setOrder(result.order);
      clear();
    } catch (cause) {
      setError((cause as Error).message || t("The order could not be placed."));
    } finally {
      setPlacing(false);
    }
  }

  return (
    <section className="page">
      <h1>{t("Checkout")}</h1>
      <p className="form-note" role="note">
        {t("This shop does not take payment and nothing ships.")}
      </p>

      <ol className="steps">
        {steps.map((entry, index) => (
          <li
            key={entry.id}
            className={index === stepIndex ? "step is-current" : index < stepIndex ? "step is-done" : "step"}
          >
            <span className="step-dot">{index < stepIndex ? "✓" : index + 1}</span>
            <span>{t(entry.label)}</span>
          </li>
        ))}
      </ol>

      <div className="checkout">
        <div className="form">
          {step === "address" ? (
            <fieldset className="fieldset">
              <legend>{t("Delivery address (test values)")}</legend>
              <div className="field">
                <label className="label" htmlFor="line1">
                  {t("Street address")}
                </label>
                <input
                  id="line1"
                  required
                  autoComplete="address-line1"
                  value={address.line1}
                  onChange={(event) => setAddress({ ...address, line1: event.target.value })}
                />
              </div>
              <div className="field">
                <label className="label" htmlFor="city">
                  {t("City")}
                </label>
                <input
                  id="city"
                  required
                  autoComplete="address-level2"
                  value={address.city}
                  onChange={(event) => setAddress({ ...address, city: event.target.value })}
                />
              </div>
              <div className="field-row">
                <div className="field">
                  <label className="label" htmlFor="country">
                    {t("Country")}
                  </label>
                  <input
                    id="country"
                    required
                    autoComplete="country-name"
                    value={address.country}
                    onChange={(event) => setAddress({ ...address, country: event.target.value })}
                  />
                </div>
                <div className="field">
                  <label className="label" htmlFor="postalCode">
                    {t("Postal code")}
                  </label>
                  <input
                    id="postalCode"
                    required
                    autoComplete="postal-code"
                    value={address.postalCode}
                    onChange={(event) => setAddress({ ...address, postalCode: event.target.value })}
                  />
                </div>
              </div>
            </fieldset>
          ) : null}

          {step === "payment" ? (
            <fieldset className="fieldset">
              <legend>{t("Card (test number)")}</legend>
              <div className="field">
                <label className="label" htmlFor="cardName">
                  {t("Name on card")}
                </label>
                <input
                  id="cardName"
                  autoComplete="cc-name"
                  value={card.name}
                  onChange={(event) => setCard({ ...card, name: event.target.value })}
                />
              </div>
              <div className="field">
                <label className="label" htmlFor="cardNumber">
                  {t("Card number")}
                </label>
                <input
                  id="cardNumber"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  placeholder="4242 4242 4242 4242"
                  value={card.number}
                  onChange={(event) => setCard({ ...card, number: formatCardNumber(event.target.value) })}
                />
              </div>
              <div className="field-row">
                <div className="field">
                  <label className="label" htmlFor="cardExpiry">
                    {t("Expiry")}
                  </label>
                  <input
                    id="cardExpiry"
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    placeholder="MM/YY"
                    value={card.expiry}
                    onChange={(event) => setCard({ ...card, expiry: formatExpiry(event.target.value) })}
                  />
                </div>
                <div className="field">
                  <label className="label" htmlFor="cardCvc">
                    {t("Security code")}
                  </label>
                  <input
                    id="cardCvc"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    placeholder="123"
                    value={card.cvc}
                    onChange={(event) => setCard({ ...card, cvc: digitsOnly(event.target.value).slice(0, 4) })}
                  />
                </div>
              </div>
              <p className="form-note">
                {t(
                  "Payment is simulated. 4242 4242 4242 4242 is Stripe's published test number: nothing is charged, the details stay in this page, and only the last four digits appear on the review step.",
                )}
              </p>
            </fieldset>
          ) : null}

          {step === "review" ? (
            <div className="review-panel">
              <h2 className="summary-title">{t("Check the details")}</h2>
              <dl className="review-list">
                <div>
                  <dt>{t("Ship to")}</dt>
                  <dd>
                    {address.line1}
                    <br />
                    {address.city}, {address.postalCode}
                    <br />
                    {address.country}
                  </dd>
                </div>
                <div>
                  <dt>{t("Card")}</dt>
                  <dd className="mono">{t("{name} ending {last4}", { name: card.name, last4: digitsOnly(card.number).slice(-4) })}</dd>
                </div>
                <div>
                  <dt>{t("Items")}</dt>
                  <dd>{lines.reduce((sum, line) => sum + line.quantity, 0)}</dd>
                </div>
              </dl>
              <button type="button" className="btn btn-quiet" onClick={() => setStep("address")}>
                {t("Edit address")}
              </button>
            </div>
          ) : null}

          {error ? (
            <p className="form-error" role="alert">
              {error}
            </p>
          ) : null}

          <div className="buy">
            {step === "review" ? (
              <button type="button" className="btn btn-primary" disabled={placing} onClick={placeOrder}>
                {placing
                  ? t("Placing order…")
                  : user
                    ? t("Place order · {total}", { total: money(total) })
                    : t("Sign in to place the order · {total}", { total: money(total) })}
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={goNext}>
                {t("Continue to {step}", { step: t(steps[stepIndex + 1]?.label ?? "").toLowerCase() })}
              </button>
            )}
            <button type="button" className="btn btn-quiet" onClick={goBack}>
              {stepIndex === 0 ? t("Back to cart") : t("Back")}
            </button>
          </div>
        </div>

        <aside className="summary" aria-label={t("Order summary")}>
          <h2 className="summary-title">{t("Order summary")}</h2>
          <ul className="summary-items">
            {lines.map((line) => (
              <li key={keyFor(line)}>
                <span>
                  {itemName(line.slug, locale, line.name)}
                  {variantLabel(line) ? <span className="summary-variant"> · {variantLabel(line)}</span> : null} × {line.quantity}
                </span>
                <span className="mono">{money(line.unitPrice * line.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="summary-total">
            <span>{t("Total")}</span>
            <span className="mono">{money(total)}</span>
          </p>
        </aside>
      </div>
    </section>
  );
}
