import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useDocTitle, useI18n } from "../i18n";

export function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useI18n();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useDocTitle(mode === "login" ? "Sign in" : "Create an account");

  const params = new URLSearchParams(location.search);
  const next = params.get("next");
  const target = (next && next.startsWith("/") ? next : null) ?? (location.state as { from?: string } | null)?.from ?? "/";

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (mode === "login") await login(email, password);
      else await register(email, password, name);
      navigate(target, { replace: true });
    } catch (cause) {
      setError((cause as Error).message || t("That did not work. Try again."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="page-narrow">
      <h1>{mode === "login" ? t("Sign in") : t("Create an account")}</h1>
      <form className="form" onSubmit={submit}>
        {mode === "register" ? (
          <div className="field">
            <label className="label" htmlFor="name">
              {t("Name")}
            </label>
            <input id="name" required autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} />
          </div>
        ) : null}
        <div className="field">
          <label className="label" htmlFor="email">
            {t("Email")}
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <div className="field">
          <label className="label" htmlFor="password">
            {t("Password")}
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={mode === "register" ? 8 : 1}
            autoComplete={mode === "register" ? "new-password" : "current-password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>
        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? t("Working…") : mode === "login" ? t("Sign in") : t("Create account")}
        </button>
      </form>
      <p className="notice">
        {mode === "login" ? t("No account yet?") : t("Already registered?")}{" "}
        <button
          type="button"
          className="btn btn-quiet"
          onClick={() => setMode(mode === "login" ? "register" : "login")}
        >
          {mode === "login" ? t("Create one") : t("Sign in")}
        </button>
      </p>
    </section>
  );
}
