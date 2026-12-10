import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api, type Product, type ProductList } from "../api/client";
import { CategoryStrip } from "../components/CategoryStrip";
import { DealBand } from "../components/DealBand";
import { HeroCarousel } from "../components/HeroCarousel";
import { ProductCard } from "../components/ProductCard";
import { ProductCarousel } from "../components/ProductCarousel";
import { TwoUpBanner } from "../components/TwoUpBanner";
import { ProductStage } from "../components/three/ProductStage";
import { PHOTOS } from "../data/photos";
import { ReturnIcon, ShieldIcon, TruckIcon } from "../components/icons";
import { useRevealAll } from "../hooks/useReveal";
import { categoryName, useDocTitle, useI18n } from "../i18n";

const PAGE_SIZE = 12;

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price, low to high" },
  { value: "price_desc", label: "Price, high to low" },
  { value: "name", label: "Name, A to Z" },
];

const TESTIMONIALS = [
  {
    author: "Omar H.",
    item: "No. 4 Cast Iron Skillet",
    rating: 5,
    quote:
      "Three winters of daily eggs and it still looks new. The handle stays cool and the seasoning has never flaked.",
  },
  {
    author: "Nadia S.",
    item: "Stoneware Pour-Over Set",
    rating: 4,
    quote:
      "Thick walls hold heat through a slow pour. The carafe is heavier than it looks, which I have come to like.",
  },
  {
    author: "Yusuf K.",
    item: "Waxed Canvas Rucksack",
    rating: 5,
    quote:
      "Carried it through a week of rain in Alexandria. Everything inside stayed dry, and the straps softened in a month.",
  },
];

export function Home() {
  useRevealAll();
  const { t, locale } = useI18n();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [category, setCategory] = useState("");
  const [hero, setHero] = useState<Product | null>(null);
  const [all, setAll] = useState<Product[]>([]);
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [categories, setCategories] = useState<string[]>([]);
  const [data, setData] = useState<ProductList | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useDocTitle(category ? category : null);

  const CATEGORY_BLURB: Record<string, string> = {
    Kitchen: t("Cast iron, carbon steel, stoneware."),
    Desk: t("Felt, brass, cedar."),
    Bags: t("Waxed canvas and bridle leather."),
    Outdoors: t("Wool, ash, enamel."),
  };

  useEffect(() => {
    setCategory(searchParams.get("category") ?? "");
    setSubmitted(searchParams.get("search") ?? "");
    setQuery(searchParams.get("search") ?? "");
    setPage(1);
  }, [searchParams]);

  useEffect(() => {
    api
      .getProduct("no-4-cast-iron-skillet")
      .then((result) => setHero(result.product))
      .catch(() => setHero(null));
    api
      .listProducts({ limit: 50, sort: "newest" })
      .then((result) => setAll(result.items))
      .catch(() => setAll([]));
    api
      .listCategories()
      .then((result) => setCategories(result.categories))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .listProducts({
        q: submitted || undefined,
        category: category || undefined,
        sort,
        page,
        limit: PAGE_SIZE,
      })
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setError(null);
      })
      .catch((cause: Error) => {
        if (cancelled) return;
        setError(cause.message || t("The catalogue could not be loaded."));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [submitted, category, sort, page, attempt, t]);

  const filtered = Boolean(submitted || category);
  const fresh = all.slice(0, 6);
  const bestsellers = all.filter((item) => item.badge === "bestseller");
  const deals = all.filter((item) => item.compareAtPrice && item.compareAtPrice > item.price);

  function clearFilters() {
    setQuery("");
    setSubmitted("");
    setCategory("");
    setPage(1);
  }

  return (
    <>
      <HeroCarousel hero={hero} catalogue={all} />

      <ul className="trust-strip" aria-label={t("What the shop promises")}>
        <li>
          <TruckIcon />
          <span>
            <strong>{t("Free shipping over $75")}</strong>
            {t("Ships within two days")}
          </span>
        </li>
        <li>
          <ReturnIcon />
          <span>
            <strong>{t("30-day returns")}</strong>
            {t("No questions, no restocking fee")}
          </span>
        </li>
        <li>
          <ShieldIcon />
          <span>
            <strong>{t("Repairs for life")}</strong>
            {t("Send it back, we fix it free")}
          </span>
        </li>
      </ul>

      <ProductCarousel title="New this month" items={fresh} linkLabel="All eighteen pieces" />

      <TwoUpBanner />

      <ProductCarousel title="Bestsellers" items={bestsellers} linkLabel="All eighteen pieces" />

      <DealBand items={deals} />

      <CategoryStrip items={all} />




      <section className="band editorial reveal" aria-labelledby="editorial-title">
        <div className="editorial-media">
          <img
            className="editorial-photo"
            src={PHOTOS[hero?.art ?? "skillet"]}
            alt={hero ? hero.name : t("Cast iron skillet")}
            loading="lazy"
            width={900}
            height={1125}
          />
        </div>
        <div className="editorial-copy">
          <p className="eyebrow">{t("In the workshop")}</p>
          <h2 id="editorial-title">{t("One pan, seasoned for a lifetime")}</h2>
          <p>
            {t(
              "Cast in one piece, seasoned with flaxseed oil, and better every time you use it.",
            )}
          </p>
          <dl className="editorial-facts">
            <div>
              <dt>{t("Cooking surface")}</dt>
              <dd>{t("10 in")}</dd>
            </div>
            <div>
              <dt>{t("Weight")}</dt>
              <dd>{t("1.8 kg")}</dd>
            </div>
            <div>
              <dt>{t("Oven safe")}</dt>
              <dd>{t("To 260°C")}</dd>
            </div>
          </dl>
          <Link className="btn btn-primary" to="/product/no-4-cast-iron-skillet">
            {t("See the No. 4 skillet")}
          </Link>
        </div>
      </section>


      <section className="band story reveal" aria-labelledby="story-title">
        <div className="story-copy">
          <p className="eyebrow">{t("Why it lasts")}</p>
          <h2 id="story-title">{t("Made to be mended")}</h2>
          <p>
            {t(
              "A handle that unscrews, a seam that restitches, a blade that grinds back. Send it in and it comes home fixed.",
            )}
          </p>
          <Link className="btn" to="/product/carbon-steel-chef-knife">
            {t("Read about the chef knife")}
          </Link>
        </div>
        <ul className="story-steps">
          <li>
            <span className="story-number mono">01</span>
            <h3>{t("Made in batches")}</h3>
            <p>{t("Small runs, so a piece can be checked by the person who made it.")}</p>
          </li>
          <li>
            <span className="story-number mono">02</span>
            <h3>{t("Repaired, not replaced")}</h3>
            <p>{t("Free repairs for life on every item in the catalogue.")}</p>
          </li>
          <li>
            <span className="story-number mono">03</span>
            <h3>{t("Shipped in two days")}</h3>
            <p>{t("Packed in paper and card, with no plastic in the box.")}</p>
          </li>
        </ul>
      </section>

      <section className="band band-tint testimonials reveal" aria-labelledby="testimonials-title">
        <div className="section-head">
          <h2 id="testimonials-title">{t("What people say")}</h2>
          <p className="section-note">{t("Collected over the first two years")}</p>
        </div>
        <ul className="testimonial-list">
          {TESTIMONIALS.map((entry) => (
            <li className="testimonial" key={entry.author}>
              <p className="review-stars" aria-label={t("{n} out of 5", { n: entry.rating })}>
                {"★".repeat(entry.rating)}
                <span className="review-dim">{"★".repeat(5 - entry.rating)}</span>
              </p>
              <blockquote>{t(entry.quote)}</blockquote>
              <p className="review-meta">
                {t(entry.author)} · {t(entry.item)}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="band newsletter reveal" aria-labelledby="newsletter-title">
        <div>
          <h2 id="newsletter-title">{t("Notes from the workshop")}</h2>
          <p>
            {t("One letter a month: what came off the bench, what is being repaired, and what is nearly gone.")}
          </p>
        </div>
        <NewsletterForm />
      </section>

      <section className="listing reveal" id="shop" aria-labelledby="listing-title">
        {category ? (
          <div className="category-head">
            <p className="eyebrow">{t("Shelf")}</p>
            <h1>{categoryName(category, locale)}</h1>
            <p className="category-head-blurb">{CATEGORY_BLURB[category] ?? t("Selected pieces.")}</p>
          </div>
        ) : null}

        <div className="listing-head">
          <h1 id="listing-title">{category ? t("In this shelf") : t("Catalogue")}</h1>
          <p className="listing-note">
            {data
              ? t(data.total === 1 ? "{n} item" : "{n} items", { n: data.total })
              : t("Loading items")}
            {category ? ` ${t("in {name}", { name: categoryName(category, locale) })}` : ""}
            {submitted ? ` ${t("matching “{term}”", { term: submitted })}` : ""}
          </p>
        </div>

        <form
          className="filters"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            setPage(1);
            setSubmitted(query.trim());
          }}
        >
          <div className="filter filter-search">
            <label className="label" htmlFor="search">
              {t("Search")}
            </label>
            <input
              id="search"
              type="search"
              placeholder={t("Knife, walnut, enamel")}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>

          <div className="filter">
            <label className="label" htmlFor="category">
              {t("Category")}
            </label>
            <select
              id="category"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setPage(1);
              }}
            >
              <option value="">{t("All categories")}</option>
              {categories.map((name) => (
                <option key={name} value={name}>
                  {categoryName(name, locale)}
                </option>
              ))}
            </select>
          </div>

          <div className="filter">
            <label className="label" htmlFor="sort">
              {t("Sort")}
            </label>
            <select id="sort" value={sort} onChange={(event) => setSort(event.target.value)}>
              {SORTS.map((option) => (
                <option key={option.value} value={option.value}>
                  {t(option.label)}
                </option>
              ))}
            </select>
          </div>

          <div className="filter filter-actions">
            <button type="submit" className="btn btn-primary">
              {t("Search")}
            </button>
            {filtered ? (
              <button type="button" className="btn btn-quiet" onClick={clearFilters}>
                {t("Clear")}
              </button>
            ) : null}
          </div>
        </form>

        <div className="results" aria-busy={loading}>
          {error ? (
            <div className="state state-error" role="alert">
              <p>{error}</p>
              <button type="button" className="btn" onClick={() => setAttempt((value) => value + 1)}>
                {t("Try again")}
              </button>
            </div>
          ) : null}

          {!error && loading && !data ? <p className="notice">{t("Loading the catalogue…")}</p> : null}

          {!error && data && data.items.length === 0 ? (
            <div className="state">
              <p>
                {submitted
                  ? t("Nothing matches “{term}”.", { term: submitted })
                  : t("Nothing matches those filters.")}
              </p>
              <button type="button" className="btn" onClick={clearFilters}>
                {t("Show everything")}
              </button>
            </div>
          ) : null}

          {!error && data && data.items.length > 0 ? (
            <div className="grid">
              {data.items.map((product, index) => (
                <ProductCard key={product._id} product={product} priority={index < 4} />
              ))}
            </div>
          ) : null}
        </div>

        {data && data.pages > 1 && !error ? (
          <nav className="pager" aria-label={t("Catalogue pages")}>
            <button
              type="button"
              className="btn"
              disabled={data.page <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              {t("Previous")}
            </button>
            <p className="pager-status">{t("Page {page} of {pages}", { page: data.page, pages: data.pages })}</p>
            <button
              type="button"
              className="btn"
              disabled={data.page >= data.pages}
              onClick={() => setPage((current) => current + 1)}
            >
              {t("Next")}
            </button>
          </nav>
        ) : null}
      </section>
    </>
  );
}

function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);
  const { t } = useI18n();

  if (joined) {
    return (
      <p className="newsletter-done" role="status">
        {t("Thank you. You are on the list.")}
      </p>
    );
  }

  return (
    <form
      className="newsletter-form"
      onSubmit={(event) => {
        event.preventDefault();
        if (email.trim()) setJoined(true);
      }}
    >
      <label className="label" htmlFor="newsletter-email">
        {t("Email")}
      </label>
      <div className="newsletter-row">
        <input
          id="newsletter-email"
          type="email"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <button type="submit" className="btn btn-primary">
          {t("Join the list")}
        </button>
      </div>
    </form>
  );
}
