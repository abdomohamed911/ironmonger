import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, HashRouter } from "react-router-dom";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";
import { I18nProvider } from "./i18n";
import "./index.css";
import "./layout-reference.css";

// GitHub Pages serves static files only, so a build made for it uses hash
// routing whatever API it talks to. The Express build keeps real paths.
const Router = import.meta.env.VITE_STATIC === "1" ? HashRouter : BrowserRouter;

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <I18nProvider>
      <Router>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <App />
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </Router>
    </I18nProvider>
  </React.StrictMode>,
);
