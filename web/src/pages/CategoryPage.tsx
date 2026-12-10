import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, type Product } from "../api/client";
import { ProductCard } from "../components/ProductCard";
import { useI18n, categoryName } from "../i18n";
import { useDocTitle } from "../i18n";

const SHELVES = ["Kitchen", "Desk", "Bags", "Outdoors"];

const INTROS: Record<string, string> = {
  Kitchen:
    "Cast iron skillets, carbon steel knives and stoneware, seasoned or finished by hand before they leave the bench.",
  Desk:
    "Oak boards, felt desk mats and brass lamps for the hours you spend sitting down. Weighted, quiet, repairable.",
  Bags: "Waxed canvas and bridle leather, cut in small runs and stitched so a seam can be reopened and closed again.",
  Outdoors: "Wool blankets, ash stools and enamelware for the cold end of the year.",
};

const PRICE_BANDS = [
  { id: "all", label: "Any price", min: 0, max: Infinity },
  { id: "under50", label: "Under $50", min: 0, max: 50 },
  { id: "50to120", label: "$50 to $120", min: 50, max: 120 },
  { id: "120to200", label: "$120 to $200", min: 120, max: 200 },
  { id: "over200", label: "Over $200", min: 200, max: Infinity },
];

const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "price_asc", label: "Price, low to high" },
  { value: "price_desc", label: "Price, high to low" },
  { value: "name", label: "Name, A to Z" },
];

export function CategoryPage() {
  const { category: rawCategory = "Kitchen" } = useParams();
  // A shelf link may arrive in any case; match it to the canonical name so
  // /shelf/kitchen and /shelf/Kitchen open the same shelf.
  const category =
    SHELVES.find((shelf) => shelf.toLowerCase() === rawCategory.toLowerCase()) ?? rawCategory;
  const { t, locale, money } = useI18n();
  const [items, setItems] = useState<Product[]>([]);
  const [band, setBand] = useState("all");
  const [sort, setSort] = useState("featured");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useDocTitle(category);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .listProducts({ category, limit: 50, sort: "newest" })
      .then((result) => {
        if (cancelled) return;
        setItems(result.items);
        setError(null);
      })
      .catch((cause: Error) => {
        if (!cancelled) setError(cause.message || t("The shelf could not be loaded."));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [category, t]);

  const shown = useMemo(() => {
    const active = PRICE_BANDS.find((entry) => entry.id === band) ?? PRICE_BANDS[0];
    const filtered = items.filter((item) => item.price >= active.min && item.price < active.max);
    const sorted = [...filtered];
    if (sort === "price_asc") sorted.sort((a, b) => a.price - b.price);
    if (sort === "price_desc") sorted.sort((a, b) => b.price - a.price);
    if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name));
    return sorted;
  }, [items, band, sort]);

  const cheapest = items.length > 0 ? Math.min(...items.map((item) => item.price)) : null;

  return (
    <section className="category-page">
      <nav className="crumbs" aria-label={t("Breadcrumb")}>
        <Link to="/">{t("Home")}</Link>
        <span aria-hidden="true">/</span>
        <Link to="/#shop">{t("Catalogue")}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{categoryName(category, locale)}</span>
      </nav>

      <header className="category-head">
        <h1>{categoryName(category, locale)}</h1>
        <p className="category-intro">{t(INTROS[category] ?? "Selected pieces from the workshop.")}</p>
      </header>

      <div className="category-body">
        <aside className="category-filters" aria-label={t("Filter this shelf")}>
          <div className="filter-block">
            <p className="filter-title">{t("Shelf")}</p>
            <ul className="filter-list">
              {SHELVES.map((name) => (
                <li key={name}>
                  <Link
                    className={name === category ? "filter-link is-on" : "filter-link"}
                    to={`/shelf/${name}`}
                  >
                    {categoryName(name, locale)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="filter-block">
            <p className="filter-title">{t("Price")}</p>
            <ul className="filter-list">
              {PRICE_BANDS.map((entry) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    className={entry.id === band ? "filter-link is-on" : "filter-link"}
                    onClick={() => setBand(entry.id)}
                    aria-pressed={entry.id === band}
                  >
                    {t(entry.label)}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="filter-block">
            <p className="filter-title">{t("Sort")}</p>
            <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label={t("Sort")}>
              {SORTS.map((option) => (
                <option key={option.value} value={option.value}>
                  {t(option.label)}
                </option>
              ))}
            </select>
          </div>

          <p className="filter-note">
            {cheapest !== null ? t("From {price}", { price: money(cheapest) }) : null}
            {items.length > 0 ? ` · ${t(items.length === 1 ? "{n} piece" : "{n} pieces", { n: items.length })}` : null}
          </p>
        </aside>

        <div className="category-results">
          <div className="category-count">
            <p>
              {loading
                ? t("Loading the shelf…")
                : t(shown.length === 1 ? "{n} item" : "{n} items", { n: shown.length })}
            </p>
          </div>

          {error ? (
            <div className="state state-error" role="alert">
              <p>{error}</p>
            </div>
          ) : null}

          {!error && !loading && shown.length === 0 ? (
            <div className="state">
              <p>{t("Nothing on this shelf at that price.")}</p>
              <button type="button" className="btn" onClick={() => setBand("all")}>
                {t("Show every price")}
              </button>
            </div>
          ) : null}

          {!error && shown.length > 0 ? (
            <div className="category-grid">
              {shown.map((product, index) => (
                <ProductCard key={product._id} product={product} priority={index < 4} />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
