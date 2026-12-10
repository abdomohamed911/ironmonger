import { useState } from "react";
import { Link } from "react-router-dom";
import { categoryName, useI18n } from "../i18n";
import { CURRENCIES, LOCALES } from "../i18n/currency";
import { PaymentMarks } from "./icons";

export function SiteFooter() {
  const { t, locale, currency, setLocale, setCurrency } = useI18n();
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);

  const shop = [
    { label: t("All products"), to: "/#shop" },
    { label: categoryName("Kitchen", locale), to: "/?category=Kitchen#shop" },
    { label: categoryName("Desk", locale), to: "/?category=Desk#shop" },
    { label: categoryName("Bags", locale), to: "/?category=Bags#shop" },
    { label: categoryName("Outdoors", locale), to: "/?category=Outdoors#shop" },
    { label: t("Sale"), to: "/#deals" },
  ];

  const help = [
    { label: t("Shipping"), to: "/#shop" },
    { label: t("Returns"), to: "/#shop" },
    { label: t("Repairs for life"), to: "/#story-title" },
    { label: t("Care guide"), to: "/#story-title" },
    { label: t("Size guide"), to: "/#shop" },
    { label: t("Contact"), to: "/#newsletter-title" },
  ];

  const about = [
    { label: t("Our story"), to: "/#story-title" },
    { label: t("Materials"), to: "/#editorial-title" },
    { label: t("Why it lasts"), to: "/#story-title" },
    { label: t("Reviews"), to: "/#testimonials-title" },
    { label: t("Notes from the workshop"), to: "/#newsletter-title" },
  ];

  const account = [
    { label: t("Sign in"), to: "/login" },
    { label: t("Orders"), to: "/orders" },
    { label: t("Saved items"), to: "/wishlist" },
    { label: t("Cart"), to: "/cart" },
  ];

  const columns = [
    { title: t("Shop"), links: shop },
    { title: t("Help"), links: help },
    { title: t("About"), links: about },
    { title: t("Account"), links: account },
  ];



  function renderLink(link: { label: string; to: string }, className = "foot-link") {
    return (
      <Link className={className} to={link.to} key={link.label}>
        {link.label}
      </Link>
    );
  }

  function join(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (email.trim()) setJoined(true);
  }

  return (
    <footer className="site-footer">
      <div className="foot-inner">
        <div className="foot-columns">
          {columns.map((column) => (
            <nav className="foot-col" key={column.title} aria-label={column.title}>
              <h2 className="foot-head">{column.title}</h2>
              {column.links.map((link) => renderLink(link))}
            </nav>
          ))}

        </div>

        <div className="foot-bottom">
          <section className="foot-news" aria-labelledby="foot-news-title">
            <h2 className="foot-head" id="foot-news-title">{t("More")}</h2>
          <p className="foot-note">{t("One letter a month from the bench.")}</p>
          <form className="foot-join" onSubmit={join}>
            <label className="sr-only" htmlFor="foot-email">
              {t("Email")}
            </label>
            <input
              id="foot-email"
              type="email"
              required
              placeholder={t("Email address")}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              {joined ? t("Joined") : t("Join")}
            </button>
          </form>
          {joined ? (
            <p className="foot-join-note" role="status">
              {t("Thanks. One letter a month, nothing else.")}
            </p>
          ) : null}
          <div className="foot-selects">
            <label className="sr-only" htmlFor="foot-locale">
              {t("Language")}
            </label>
            <select
              id="foot-locale"
              value={locale}
              onChange={(event) => setLocale(event.target.value === "ar" ? "ar" : "en")}
            >
              {LOCALES.map((entry) => (
                <option key={entry.code} value={entry.code}>
                  {entry.label[entry.code]}
                </option>
              ))}
            </select>
            <label className="sr-only" htmlFor="foot-currency">
              {t("Currency")}
            </label>
            <select
              id="foot-currency"
              value={currency}
              onChange={(event) => setCurrency(event.target.value as typeof currency)}
            >
              {CURRENCIES.map((entry) => (
                <option key={entry.code} value={entry.code}>
                  {entry.label[locale]}
                </option>
              ))}
            </select>
          </div>
        
          </section>

          <section className="foot-about" aria-labelledby="foot-about-title">
          <h2 className="foot-head" id="foot-about-title">
            {t("About Ironmonger")}
          </h2>
          <p>{t("Kitchen, desk and outdoors, made in small batches and built to be mended.")}</p>
        </section>

        <p className="foot-top">
          <a href="#top">{t("Back to top")}</a>
        </p>

        <div className="foot-meta">
          <PaymentMarks />
        </div>

          <p className="foot-copy">{t("© 2026 Ironmonger. Prices in {currency}.", { currency })}</p>
        </div>
      </div>
    </footer>
  );
}
