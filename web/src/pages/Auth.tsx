import { useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useDocTitle, useI18n } from "../i18n";

/**
 * The two account forms. They sit on their own white page with no header and no
 * footer, so the only way on or off is the wordmark and the line under the form.
 */

function nextTarget(search: string, from?: string): string {
  const asked = new URLSearchParams(search).get("next");
  if (asked && asked.startsWith("/")) return asked;
  if (from && from.startsWith("/")) return from;
  return "/";
}

function EyeIcon({ open }: { open: boolean }) {
  return open ? (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path
        d="M3 12s3.6-6 9-6 9 6 9 6-3.6 6-9 6-9-6-9-6Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <circle cx="12" cy="12" r="2.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path
        d="M3 12s3.6-6 9-6c2 0 3.7.7 5.1 1.7M21 12s-3.6 6-9 6c-2 0-3.7-.7-5.1-1.7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path d="M4 20 20 4" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function AuthPage({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="auth-page">
      <div className="auth-col">
        <Link className="auth-word" to="/">
          {t("Ironmonger")}
        </Link>
        {children}
      </div>
    </div>
  );
}

function PasswordField({
  id,
  value,
  onChange,
  autoComplete,
  placeholder,
}: {
  id: string;
  value: string;
  onChange: (next: string) => void;
  autoComplete: string;
  placeholder: string;
}) {
  const { t } = useI18n();
  const [shown, setShown] = useState(false);
  return (
    <div className="auth-pass">
      <input
        id={id}
        className="auth-input"
        type={shown ? "text" : "password"}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-label={placeholder}
        required
      />
      <button
        type="button"
        className="auth-eye"
        onClick={() => setShown((current) => !current)}
        aria-label={shown ? t("Hide password") : t("Show password")}
        aria-pressed={shown}
      >
        <EyeIcon open={shown} />
      </button>
    </div>
  );
}

export function SignIn() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useDocTitle(t("Sign in"));

  const state = location.state as { from?: string } | null;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(email, password);
      navigate(nextTarget(location.search, state?.from), { replace: true });
    } catch (cause) {
      setError((cause as Error).message || t("That did not work. Try again."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthPage>
      <h1 className="auth-title">{t("Sign in")}</h1>
      <p className="auth-lede">
        {t("Sign in to check out faster, keep your saved pieces and follow your orders.")}
      </p>
      <form className="auth-form" onSubmit={submit} noValidate>
        <input
          className="auth-input"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          placeholder={t("Email address")}
          aria-label={t("Email address")}
          required
        />
        <PasswordField
          id="signin-password"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
          placeholder={t("Password")}
        />
        {error ? (
          <p className="auth-error" role="alert">
            {error}
          </p>
        ) : null}
        <Link className="auth-forgot" to={`/forgot-password${location.search}`}>
          {t("Forgot password?")}
        </Link>
        <button type="submit" className="auth-submit" disabled={busy}>
          {busy ? t("Signing in") : t("Sign in")}
        </button>
      </form>
      <p className="auth-switch">
        {t("New to Ironmonger?")}{" "}
        <Link to={`/signup${location.search}`}>{t("Create an account")}</Link>
      </p>
    </AuthPage>
  );
}

export function SignUp() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [marketing, setMarketing] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useDocTitle(t("Create an account"));

  const state = location.state as { from?: string } | null;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await register(email, password, name, marketing);
      navigate(nextTarget(location.search, state?.from), { replace: true });
    } catch (cause) {
      setError((cause as Error).message || t("That did not work. Try again."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthPage>
      <h1 className="auth-title">{t("Create an account")}</h1>
      <p className="auth-lede">
        {t("One account keeps your cart, your saved pieces and your orders in the same place.")}
      </p>
      <form className="auth-form" onSubmit={submit} noValidate>
        <input
          className="auth-input"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="name"
          placeholder={t("Full name")}
          aria-label={t("Full name")}
          required
        />
        <input
          className="auth-input"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          placeholder={t("Email address")}
          aria-label={t("Email address")}
          required
        />
        <PasswordField
          id="signup-password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          placeholder={t("Password")}
        />
        <p className="auth-hint">{t("Eight characters or more.")}</p>
        {error ? (
          <p className="auth-error" role="alert">
            {error}
          </p>
        ) : null}
        <label className="auth-check">
          <input
            type="checkbox"
            checked={marketing}
            onChange={(event) => setMarketing(event.target.checked)}
          />
          <span>{t("Email me new pieces, restocks and notes from the workshop.")}</span>
        </label>
        <p className="auth-small">{t("One letter a month at most. Unsubscribe from any of them.")}</p>
        <button type="submit" className="auth-submit" disabled={busy}>
          {busy ? t("Creating account") : t("Create account")}
        </button>
      </form>
      <p className="auth-switch">
        {t("Already have an account?")}{" "}
        <Link to={`/login${location.search}`}>{t("Sign in")}</Link>
      </p>
    </AuthPage>
  );
}

export function ForgotPassword() {
  const { t } = useI18n();
  useDocTitle(t("Forgot password"));
  return (
    <AuthPage>
      <h1 className="auth-title">{t("Forgot password")}</h1>
      <p className="auth-lede">
        {t("Password reset is not open in this build yet. Write to the shop with the email address on your account and we will reset it for you.")}
      </p>
      <p className="auth-switch">
        <Link to="/login">{t("Back to sign in")}</Link>
      </p>
    </AuthPage>
  );
}
