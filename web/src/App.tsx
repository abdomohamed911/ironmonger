import { useEffect, type ReactNode } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { SiteHeader } from "./components/SiteHeader";
import { SiteFooter } from "./components/SiteFooter";
import { BackToTop } from "./components/BackToTop";
import { useAuth } from "./context/AuthContext";
import { useRevealAll } from "./hooks/useReveal";
import { useI18n } from "./i18n";
import { Cart } from "./pages/Cart";
import { Checkout } from "./pages/Checkout";
import { CategoryPage } from "./pages/CategoryPage";
import { Home } from "./pages/Home";
import { ForgotPassword, SignIn, SignUp } from "./pages/Auth";
import { Orders } from "./pages/Orders";
import { ProductDetail } from "./pages/ProductDetail";
import { Wishlist } from "./pages/Wishlist";

const AUTH_ROUTES = ["/login", "/signup", "/forgot-password"];

function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const { t } = useI18n();
  if (loading) return <p className="notice">{t("Checking your session…")}</p>;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return <>{children}</>;
}

function NotFound() {
  const { t } = useI18n();
  return (
    <section className="page-narrow">
      <h1>{t("Page not found")}</h1>
      <p className="notice">
        {t("That address does not exist.")} <a href="./">{t("Back to the catalogue")}</a>.
      </p>
    </section>
  );
}

export default function App() {
  useRevealAll();
  const { t } = useI18n();
  const location = useLocation();

  // A new page opens at its top. Shelf links and searches scroll to the
  // catalogue themselves, so they are left to the effect below.
  useEffect(() => {
    if (location.search.includes("category=") || location.search.includes("search=")) return;
    window.scrollTo(0, 0);
  }, [location.pathname, location.search]);

  // A shelf link or a search filters the catalogue and should also land the
  // reader on the shelf itself, not back at the top of the home page.
  useEffect(() => {
    if (!location.search.includes("category=") && !location.search.includes("search=")) return;
    const scroll = () => {
      const shelf = document.getElementById("shop");
      if (!shelf) return;
      shelf.scrollIntoView({ block: "start" });
      // A jump skips the scroll the reveal animation listens for, so anything
      // that lands in view has to be shown now or the shelf reads as blank.
      document.querySelectorAll<HTMLElement>(".reveal").forEach((element) => {
        const box = element.getBoundingClientRect();
        if (box.top < window.innerHeight && box.bottom > 0) element.classList.add("is-visible");
      });
    };
    const first = window.setTimeout(scroll, 200);
    const second = window.setTimeout(scroll, 700);
    return () => {
      window.clearTimeout(first);
      window.clearTimeout(second);
    };
  }, [location.search, location.key]);

  // The account forms are their own white page: no header, no footer, no
  // floating controls, just the form and the wordmark above it.
  if (AUTH_ROUTES.includes(location.pathname)) {
    return (
      <Routes>
        <Route path="/login" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="*" element={<SignIn />} />
      </Routes>
    );
  }

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        {t("Skip to content")}
      </a>
      <SiteHeader />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shelf/:category" element={<CategoryPage />} />
          <Route path="/product/:slug" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route
            path="/orders"
            element={
              <RequireAuth>
                <Orders />
              </RequireAuth>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <SiteFooter />
      <BackToTop />
    </div>
  );
}
