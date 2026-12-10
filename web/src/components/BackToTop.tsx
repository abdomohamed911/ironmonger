import { useEffect, useState } from "react";
import { useI18n } from "../i18n";

/**
 * A floating way back to the top, for long pages. It stays out of the way at
 * the top of the document and appears once the first screen has gone past.
 */
export function BackToTop() {
  const { t } = useI18n();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    // Past the first screen, and not once the footer is in view: at the bottom
    // of the page the way back is already under the thumb.
    const read = () => {
      const footer = document.querySelector(".site-footer");
      const footerNear = footer ? footer.getBoundingClientRect().top < window.innerHeight - 120 : false;
      setShown(window.scrollY > window.innerHeight && !footerNear);
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, []);

  function up(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
  }

  return (
    <button
      type="button"
      className={shown ? "back-top is-on" : "back-top"}
      onClick={up}
      aria-label={t("Back to top")}
    >
      <span className="back-top-arrow" aria-hidden="true">↑</span>
      <span className="back-top-word">{t("Top")}</span>
    </button>
  );
}
