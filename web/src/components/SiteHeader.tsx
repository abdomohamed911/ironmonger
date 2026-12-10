import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { api, type Product } from "../api/client";
import { RENDERS } from "../data/renders";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { categoryName, itemText, useI18n } from "../i18n";
import { CartIcon, HeartIcon, SearchIcon, UserIcon } from "./icons";

const CATEGORY_LINKS = [
  { name: "Kitchen", blurb: "Cast iron, carbon steel, stoneware" },
  { name: "Desk", blurb: "Felt, brass, cedar" },
  { name: "Bags", blurb: "Waxed canvas and bridle leather" },
  { name: "Outdoors", blurb: "Wool, ash, enamel" },
];

export function SiteHeader() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const { count: saved } = useWishlist();
  const { t, locale, money } = useI18n();
  const navigate = useNavigate();
  const [term, setTerm] = useState("");
  const [offer, setOffer] = useState(0);
  const [megaOpen, setMegaOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [featured, setFeatured] = useState<Product[]>([]);
  const megaRef = useRef<HTMLDivElement | null>(null);

  const offers = [
    t("Up to 30% off the winter shelf"),
    t("Free shipping on orders over $75"),
    t("Free repairs for life on everything we make"),
  ];

  useEffect(() => {
    const timer = window.setInterval(() => setOffer((current) => (current + 1) % 3), 6000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    api
      .listProducts({ limit: 3, sort: "price_desc" })
      .then((result) => setFeatured(result.items.slice(0, 2)))
      .catch(() => setFeatured([]));
  }, []);

  // The menu panel closes on Escape, on any touch outside it (including on the
  // page behind it), and locks the page from scrolling while it is open.
  useEffect(() => {
    if (!megaOpen) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMegaOpen(false);
    }
    function onDown(event: PointerEvent) {
      const target = event.target as Element | null;
      if (target?.closest(".head-menu")) return;
      const host = megaRef.current;
      if (host && !host.contains(event.target as Node)) setMegaOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
      document.body.style.overflow = previous;
    };
  }, [megaOpen]);

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = term.trim();
    // The App shell scrolls to the shelf for a search, so the address stays a
    // plain query and the reader lands on the results instead of the hero.
    navigate(value ? `/?search=${encodeURIComponent(value)}` : "/#shop");
    setMegaOpen(false);
  }

  return (
    <header className={["shop-header", megaOpen ? "is-menu-open" : "", searchOpen ? "is-search-open" : ""].filter(Boolean).join(" ")}>
      <div className="promo-bar">
        <p className="promo-offer" aria-live="polite">
          {offers[offer % offers.length]}
        </p>
        <p className="promo-ship">{t("Free shipping over $75 · 30-day returns · Repairs for life")}</p>
      </div>

      <div className="masthead">
        <button
          type="button"
          className="head-menu"
          aria-expanded={megaOpen}
          aria-controls="mega-menu"
          aria-label={t("Menu")}
          onClick={() => setMegaOpen((open) => !open)}
        >
          <span aria-hidden="true">☰</span>
        </button>
        <nav className="head-nav" aria-label={t("Main")}>
          <button
            type="button"
            className="head-nav-link nav-mega-toggle"
            aria-expanded={megaOpen}
            aria-controls="mega-menu"
            onClick={() => setMegaOpen((open) => !open)}
            onMouseEnter={() => setMegaOpen(true)}
          >
            {t("Shop")}
            <span className="nav-caret" aria-hidden="true">
              ▾
            </span>
          </button>
          <NavLink className="head-nav-link" to="/shelf/Kitchen">
            {categoryName("Kitchen", locale)}
          </NavLink>
          <NavLink className="head-nav-link" to="/shelf/Desk">
            {categoryName("Desk", locale)}
          </NavLink>
          <NavLink className="head-nav-link" to="/shelf/Bags">
            {categoryName("Bags", locale)}
          </NavLink>
          <NavLink className="head-nav-link" to="/shelf/Outdoors">
            {categoryName("Outdoors", locale)}
          </NavLink>
          <Link className="head-nav-link head-nav-deal" to="/#deals">
            {t("Sale")}
          </Link>
        </nav>

        <Link className="wordmark" to="/" aria-label={t("Ironmonger home")}>
          IRONMONGER
        </Link>

        <button
          type="button"
          className="head-search-toggle"
          aria-label={t("Search")}
          aria-expanded={searchOpen}
          onClick={() => setSearchOpen((open) => !open)}
        >
          <SearchIcon />
        </button>

        <form className={searchOpen ? "nav-search is-open" : "nav-search"} role="search" onSubmit={submitSearch}>
          <label className="sr-only" htmlFor="site-search">
            {t("Search the shop")}
          </label>
          <input
            id="site-search"
            type="search"
            placeholder={t("Search skillets, knives, canvas…")}
            value={term}
            onChange={(event) => setTerm(event.target.value)}
          />
          <button type="submit" className="nav-search-go" aria-label={t("Search")}>
            <SearchIcon />
          </button>
          <button
            type="button"
            className="nav-search-close"
            aria-label={t("Close search")}
            onClick={() => setSearchOpen(false)}
          >
            ×
          </button>
        </form>

        <div className="masthead-actions">
          <NavLink className="head-action head-action-saved" to="/wishlist">
            <HeartIcon filled={saved > 0} />
            <span className="head-action-label">{t("Saved")}</span>
            {saved > 0 ? <span className="head-badge">{saved}</span> : null}
          </NavLink>
          <NavLink className="head-action" to="/cart">
            <CartIcon />
            <span className="head-action-label">{t("Cart")}</span>
            {count > 0 ? <span className="head-badge">{count}</span> : null}
          </NavLink>
          {user ? (
            <div className="head-account">
              <NavLink className="head-action head-action-account" to="/orders">
                <UserIcon />
                <span className="head-action-label">{user.name.split(" ")[0]}</span>
              </NavLink>
              <button type="button" className="head-signout" onClick={logout}>
                {t("Sign out")}
              </button>
            </div>
          ) : (
            <NavLink className="head-action head-action-account" to="/login">
              <UserIcon />
              <span className="head-action-label">{t("Sign in")}</span>
            </NavLink>
          )}
        </div>
      </div>

      <div className="mega-host" ref={megaRef}>
        <div
          id="mega-menu"
          className={megaOpen ? "mega is-open" : "mega"}
          onMouseLeave={() => setMegaOpen(false)}
        >
          <div className="mega-col">
            <p className="mega-title">{t("Shop by shelf")}</p>
            <ul className="mega-list">
              {CATEGORY_LINKS.map((entry) => (
                <li key={entry.name}>
                  <Link to={`/?category=${entry.name}#shop`} onClick={() => setMegaOpen(false)}>
                    <span className="mega-name">{categoryName(entry.name, locale)}</span>
                    <span className="mega-blurb">{t(entry.blurb)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="mega-col mega-featured">
            <p className="mega-title">{t("Moving fastest")}</p>
            <ul className="mega-list">
              {featured.map((item) => (
                <li key={item._id}>
                  <Link to={`/product/${item.slug}`} onClick={() => setMegaOpen(false)}>
                    <span className="mega-thumb" aria-hidden="true">
                      {item.art ? <img src={RENDERS[item.art]} alt="" loading="lazy" /> : null}
                    </span>
                    <span className="mega-name">{itemText(item.slug, locale, item).name}</span>
                    <span className="mega-blurb mono">{money(item.price)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="mega-promo">
            <p className="mega-promo-kicker">{t("Winter shelf")}</p>
            <p className="mega-promo-title">{t("Up to 30% off")}</p>
            <p className="mega-promo-copy">{t("Cast iron, wool and canvas, while the batch lasts.")}</p>
            <Link className="btn btn-primary" to="/#deals" onClick={() => setMegaOpen(false)}>
              {t("Shop the offers")}
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
