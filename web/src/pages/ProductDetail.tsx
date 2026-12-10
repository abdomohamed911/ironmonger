import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, type Product } from "../api/client";
import { ProductCard } from "../components/ProductCard";
import { ProductStage } from "../components/three/ProductStage";
import { RENDERS } from "../data/renders";
import { PaymentMarks, ReturnIcon, ShieldIcon, TruckIcon } from "../components/icons";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { categoryName, colourName, itemText, sizeName, useDocTitle, useI18n } from "../i18n";

function deliveryWindow(postcode: string, locale: string): string {
  const start = new Date();
  start.setDate(start.getDate() + 2);
  const end = new Date(start);
  end.setDate(end.getDate() + 2);
  const tag = locale === "ar" ? "ar-EG-u-nu-latn" : "en-GB";
  const format = (date: Date) => date.toLocaleDateString(tag, { weekday: "short", day: "numeric", month: "short" });
  return `${format(start)} – ${format(end)} · ${postcode}`;
}

export function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const { t, locale, money } = useI18n();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [colourIndex, setColourIndex] = useState(0);
  const [sizeIndex, setSizeIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const [postcode, setPostcode] = useState("");
  const [delivery, setDelivery] = useState<string | null>(null);
  const [deliveryError, setDeliveryError] = useState<string | null>(null);
  const [showSticky, setShowSticky] = useState(false);
  const [view, setView] = useState<"photo" | "3d">("photo");
  const buyRef = useRef<HTMLDivElement | null>(null);

  useDocTitle(product ? itemText(product.slug, locale, product).name : null);

  useEffect(() => {
    if (!slug) return;
    setProduct(null);
    setError(null);
    setAdded(false);
    setQuantity(1);
    setColourIndex(0);
    setSizeIndex(0);
    setDelivery(null);
    setPostcode("");
    api
      .getProduct(slug)
      .then((result) => {
        setProduct(result.product);
        const defaultSize = result.product.sizes?.findIndex((size) => size.priceDelta === 0) ?? -1;
        if (defaultSize > 0) setSizeIndex(defaultSize);
        return api.listProducts({ category: result.product.category, limit: 4 });
      })
      .then((list) => setRelated(list.items.filter((item) => item.slug !== slug).slice(0, 4)))
      .catch((cause: Error) => setError(cause.message || t("That item could not be loaded.")));
  }, [slug, t]);

  useEffect(() => {
    const node = buyRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) setShowSticky(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0.1 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [product]);

  const colours = product?.colours ?? [];
  const sizes = product?.sizes ?? [];
  const baseReviews = product?.reviews ?? [];
  const colour = colours[colourIndex] ?? colours[0];
  const size = sizes[sizeIndex];

  const price = useMemo(() => {
    if (!product) return 0;
    return Math.max(0, product.price + (size?.priceDelta ?? 0));
  }, [product, size]);

  const rating = baseReviews.length
    ? Math.round((baseReviews.reduce((sum, review) => sum + review.rating, 0) / baseReviews.length) * 10) / 10
    : 4;

  const breakdown = [5, 4, 3, 2, 1].map((star) => {
    const count = baseReviews.filter((review) => review.rating === star).length;
    return { star, count, share: baseReviews.length ? Math.round((count / baseReviews.length) * 100) : 0 };
  });

  if (error) {
    return (
      <section className="page-narrow">
        <h1>{t("Item not available")}</h1>
        <p className="notice" role="alert">
          {error}
        </p>
        <Link to="/">{t("Back to the catalogue")}</Link>
      </section>
    );
  }

  if (!product) return <p className="notice">{t("Loading item…")}</p>;

  const text = itemText(product.slug, locale, product);
  const reviews = baseReviews.map((review, index) => ({ ...review, ...(text.reviews[index] ?? {}) }));
  const soldOut = product.stock <= 0;
  const was = product.compareAtPrice && product.compareAtPrice > product.price ? product.compareAtPrice : null;
  const pickedColour = colour ? colourName(colour.name, locale) : undefined;
  const pickedSize = size ? sizeName(size.name, locale) : undefined;
  const saved = has(product._id);
  const listJoin = locale === "ar" ? "، " : ", ";

  function addToCart() {
    if (!product) return;
    add(product, { quantity, colour: pickedColour, size: pickedSize });
    setAdded(true);
  }

  function checkDelivery(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = postcode.trim();
    if (!/^[A-Za-z0-9 -]{3,8}$/.test(trimmed)) {
      setDeliveryError(t("Enter a postcode of 3 to 8 characters."));
      setDelivery(null);
      return;
    }
    setDeliveryError(null);
    setDelivery(deliveryWindow(trimmed.toUpperCase(), locale));
  }

  return (
    <section className="page product-page">
      <nav className="breadcrumb" aria-label={t("Breadcrumb")}>
        <Link to="/">{t("Catalogue")}</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/?category=${product.category}#shop`}>{categoryName(product.category, locale)}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{text.name}</span>
      </nav>

      <div className="product-grid">
        <div className="product-media">
          <div className="stage">
            {product.art && view === "3d" ? (
              <ProductStage art={product.art} colour={colour?.hex ?? "#26262a"} spin={0} interactive />
            ) : product.art ? (
              <img className="stage-photo" src={RENDERS[product.art]} alt={text.name} />
            ) : (
              <img src={product.imageUrl} alt={text.name} />
            )}
            {was ? <span className="stage-flag mono">-{Math.round(((was - product.price) / was) * 100)}%</span> : null}
          </div>
          {product.art ? (
            <div className="view-switch">
              <button
                type="button"
                className={view === "photo" ? "view-btn is-on" : "view-btn"}
                aria-pressed={view === "photo"}
                onClick={() => setView("photo")}
              >
                {t("Photo")}
              </button>
              <button
                type="button"
                className={view === "3d" ? "view-btn is-on" : "view-btn"}
                aria-pressed={view === "3d"}
                onClick={() => setView("3d")}
              >
                {t("Turn it in 3D")}
              </button>
            </div>
          ) : null}
        </div>

        <div className="product-info">
          <p className="product-brand">
            {categoryName(product.category, locale)} · {text.material || "Ironmonger"}
          </p>
          <h1>{text.name}</h1>

          <div className="product-rating-row">
            <span className="stars" aria-hidden="true">
              {"★★★★★".slice(0, Math.round(rating))}
              <span className="stars-dim">{"★★★★★".slice(Math.round(rating))}</span>
            </span>
            <span className="rating-text">
              {rating.toFixed(1)} · {t("{n} reviews", { n: reviews.length })}
            </span>
            <a className="rating-jump" href="#reviews">
              {t("Read them")}
            </a>
          </div>

          <div className="product-price-row">
            <p className="product-price mono">{money(price)}</p>
            {was ? <p className="price-was price-was-lg">{money(was)}</p> : null}
            {was ? <p className="price-save mono">{t("Save {amount}", { amount: money(was - product.price) })}</p> : null}
          </div>
          <p className={soldOut ? "stock-line is-out" : "stock-line"}>
            {soldOut
              ? t("Sold out")
              : product.stock < 5
                ? t("Only {n} left", { n: product.stock })
                : t("In stock, ships in two days")}
          </p>

          <p className="detail-description">{text.description}</p>

          {colours.length > 0 ? (
            <div className="option-group">
              <p className="label">{t("Colour: {name}", { name: colour ? colourName(colour.name, locale) : "" })}</p>
              <div className="swatches">
                {colours.map((option, index) => (
                  <button
                    key={option.name}
                    type="button"
                    className={index === colourIndex ? "swatch is-on" : "swatch"}
                    style={{ background: option.hex }}
                    aria-pressed={index === colourIndex}
                    aria-label={colourName(option.name, locale)}
                    onClick={() => setColourIndex(index)}
                  />
                ))}
              </div>
            </div>
          ) : null}

          {sizes.length > 0 ? (
            <div className="option-group">
              <div className="option-head">
                <p className="label">{t("Size")}</p>
                <details className="size-guide">
                  <summary>{t("Size guide")}</summary>
                  <div className="size-guide-scroll">
                    <table>
                      <caption>{t("Measurements in inches")}</caption>
                      <thead>
                        <tr>
                          <th scope="col">{t("Size")}</th>
                          <th scope="col">{t("Across")}</th>
                          <th scope="col">{t("Depth")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sizes.map((option, index) => (
                          <tr key={option.name}>
                            <th scope="row">{sizeName(option.name, locale)}</th>
                            <td>{t("{n} in", { n: 8 + index * 2 })}</td>
                            <td>{t("{n} in", { n: 2 + index })}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              </div>
              <div className="size-list">
                {sizes.map((option, index) => (
                  <button
                    key={option.name}
                    type="button"
                    className={index === sizeIndex ? "size-chip is-on" : "size-chip"}
                    aria-pressed={index === sizeIndex}
                    onClick={() => setSizeIndex(index)}
                  >
                    {sizeName(option.name, locale)}
                    {option.priceDelta !== 0 ? (
                      <span className="size-delta mono">
                        {option.priceDelta > 0 ? "+" : "−"}
                        {money(Math.abs(option.priceDelta))}
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="buy" ref={buyRef}>
            <div className="qty-stepper">
              <button
                type="button"
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                aria-label={t("Decrease quantity")}
              >
                −
              </button>
              <input
                id="quantity"
                type="number"
                min={1}
                max={Math.max(1, product.stock)}
                value={quantity}
                onChange={(event) => setQuantity(Math.max(1, Number(event.target.value) || 1))}
                aria-label={t("Quantity")}
              />
              <button
                type="button"
                onClick={() => setQuantity((value) => Math.min(product.stock || 99, value + 1))}
                aria-label={t("Increase quantity")}
              >
                +
              </button>
            </div>
            <button type="button" className="btn btn-primary btn-lg buy-add" disabled={soldOut} onClick={addToCart}>
              {soldOut ? t("Sold out") : t("Add to cart · {price}", { price: money(price) })}
            </button>
            <button
              type="button"
              className={saved ? "btn buy-save is-on" : "btn buy-save"}
              aria-pressed={saved}
              onClick={() => toggle(product)}
            >
              {saved ? t("Saved") : t("Save")}
            </button>
          </div>
          {added ? (
            <p className="added-note" role="status">
              {t("Added to your cart.")} <Link to="/cart">{t("Go to cart")}</Link>
            </p>
          ) : null}

          <div className="delivery-box">
            <TruckIcon />
            <div>
              <p className="delivery-title">{t("Delivery estimate")}</p>
              <form className="postcode-form" onSubmit={checkDelivery}>
                <label className="sr-only" htmlFor="postcode">
                  {t("Postcode")}
                </label>
                <input
                  id="postcode"
                  placeholder={t("Your postcode")}
                  value={postcode}
                  onChange={(event) => setPostcode(event.target.value)}
                />
                <button type="submit" className="btn btn-quiet">
                  {t("Check")}
                </button>
              </form>
              {delivery ? (
                <p className="delivery-result" role="status">
                  {t("Arrives {window}. Free over $75.", { window: delivery })}
                </p>
              ) : null}
              {deliveryError ? (
                <p className="form-error" role="alert">
                  {deliveryError}
                </p>
              ) : null}
            </div>
          </div>

          <div className="trust-row">
            <span>
              <ReturnIcon size={18} /> {t("30-day returns")}
            </span>
            <span>
              <ShieldIcon size={18} /> {t("Repairs for life")}
            </span>
            <span>
              <TruckIcon size={18} /> {t("Ships in 2 days")}
            </span>
          </div>

          <PaymentMarks />
        </div>
      </div>

      <section className="band band-tint product-extras reveal" aria-labelledby="extras-title">
        <h2 id="extras-title">{t("The details")}</h2>
        <dl className="extras-grid">
          <div>
            <dt>{t("Material")}</dt>
            <dd>{text.material || t("See the notes above")}</dd>
          </div>
          <div>
            <dt>{t("Category")}</dt>
            <dd>{categoryName(product.category, locale)}</dd>
          </div>
          <div>
            <dt>{t("Colours")}</dt>
            <dd>
              {colours.length
                ? colours.map((entry) => colourName(entry.name, locale)).join(listJoin)
                : t("One finish")}
            </dd>
          </div>
          <div>
            <dt>{t("Sizes")}</dt>
            <dd>{sizes.length ? sizes.map((entry) => sizeName(entry.name, locale)).join(listJoin) : t("One size")}</dd>
          </div>
          <div>
            <dt>{t("Stock")}</dt>
            <dd>{soldOut ? t("Sold out") : t("{n} on the shelf", { n: product.stock })}</dd>
          </div>
          <div>
            <dt>{t("Shipping and repairs")}</dt>
            <dd>{t("Ships within two days. Repairs free for life.")}</dd>
          </div>
        </dl>
      </section>

      {reviews.length > 0 ? (
        <section className="reviews reveal" id="reviews" aria-labelledby="reviews-title">
          <div className="section-head">
            <h2 id="reviews-title">{t("Reviews")}</h2>
            <p className="section-note">{t("Collected over the first two years")}</p>
          </div>

          <div className="review-summary">
            <div className="review-score">
              <p className="review-score-value mono">{rating.toFixed(1)}</p>
              <span className="stars" aria-hidden="true">
                {"★★★★★".slice(0, Math.round(rating))}
                <span className="stars-dim">{"★★★★★".slice(Math.round(rating))}</span>
              </span>
              <p className="review-score-count">{t("{n} reviews", { n: reviews.length })}</p>
            </div>
            <ul className="review-bars">
              {breakdown.map((row) => (
                <li key={row.star}>
                  <span className="review-bar-label mono">{row.star}★</span>
                  <span className="review-bar">
                    <span style={{ width: `${row.share}%` }} />
                  </span>
                  <span className="review-bar-count mono">{row.count}</span>
                </li>
              ))}
            </ul>
          </div>

          <ul className="review-list">
            {reviews.map((review) => (
              <li className="review" key={`${review.author}-${review.title}`}>
                <div className="review-head">
                  <p className="review-title">{review.title}</p>
                  <p className="review-stars" aria-label={t("{n} out of 5", { n: review.rating })}>
                    {"★".repeat(review.rating)}
                    <span className="review-dim">{"★".repeat(5 - review.rating)}</span>
                  </p>
                </div>
                <p className="review-body">{review.body}</p>
                <div className="review-photos" aria-label={t("Photos from buyers, drawn from the catalogue art")}>
                  {product.art ? (
                    <>
                      <span className="review-photo" aria-hidden="true">
                        <img src={RENDERS[product.art]} alt="" loading="lazy" />
                      </span>
                      <span className="review-photo" aria-hidden="true">
                        <img src={RENDERS[product.art]} alt="" loading="lazy" />
                      </span>
                    </>
                  ) : null}
                </div>
                <p className="review-meta">
                  {review.author} · {review.date}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {related.length > 0 ? (
        <section className="related reveal" aria-labelledby="related-title">
          <div className="section-head">
            <h2 id="related-title">{t("More in {shelf}", { shelf: categoryName(product.category, locale) })}</h2>
            <Link className="section-link" to={`/?category=${product.category}#shop`}>
              {t("Shop the shelf")}
            </Link>
          </div>
          <div className="grid">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      ) : null}

      <div className={showSticky ? "sticky-buy is-on" : "sticky-buy"}>
        <div className="sticky-buy-info">
          <p className="sticky-buy-name">{text.name}</p>
          <p className="sticky-buy-price mono">{money(price)}</p>
        </div>
        <button type="button" className="btn btn-primary" disabled={soldOut} onClick={addToCart}>
          {soldOut ? t("Sold out") : t("Add to cart")}
        </button>
      </div>
    </section>
  );
}
