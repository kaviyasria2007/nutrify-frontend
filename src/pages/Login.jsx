import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, Eye, EyeOff, Leaf, Lock, Mail, Sparkles, Sprout } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";
import authHarvestImg from "../assets/auth-harvest.jpg";
import "../styles/auth.css";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const { token, user, isAdmin, login, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: "", password: "" });
  const [selectedRole, setSelectedRole] = useState("user");
  const [fieldErrors, setFieldErrors] = useState({});
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (token && user?.id) {
    return <Navigate to={isAdmin ? "/admin" : "/"} replace />;
  }

  const noticeMessage = location.state?.message || "";

  const validateField = (name, value) => {
    if (name === "email") {
      if (!value.trim()) return "Email address is required.";
      if (!EMAIL_REGEX.test(value.trim())) return "Please enter a valid email address.";
    }
    if (name === "password") {
      if (!value) return "Password is required.";
    }
    return "";
  };

  const update = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (error) setError("");
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    const msg = validateField(name, value);
    if (msg) setFieldErrors((prev) => ({ ...prev, [name]: msg }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    const errors = {
      email: validateField("email", form.email),
      password: validateField("password", form.password)
    };
    if (errors.email || errors.password) {
      setFieldErrors(errors);
      return;
    }

    setBusy(true);
    try {
      const loggedIn = await login({
        email: form.email.trim(),
        password: form.password
      });
      const loggedInRole = (loggedIn.role || "user").toLowerCase();

if (loggedInRole !== selectedRole) {
  logout();
  throw new Error(`Please select ${loggedInRole} to log in with this account.`);
}
      const loggedInAdmin = loggedIn.role?.toLowerCase() === "admin";
      const fromPath = location.state?.from?.pathname;
      if (fromPath && (!fromPath.startsWith("/admin") || loggedInAdmin)) {
        navigate(fromPath, { replace: true });
      } else {
        navigate(loggedInAdmin ? "/admin" : "/", { replace: true });
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <div
        className="auth-visual"
        style={{ "--auth-bg": `url(${authHarvestImg})` }}
      >
        <div className="auth-brand">
          <span className="auth-brand-mark" aria-hidden="true">
            <Sprout size={23} />
          </span>
          <span>
            nutri<span>fy.</span>
          </span>
        </div>

        <div className="auth-visual-copy">
          <span className="eyebrow light-eyebrow">A MORE MINDFUL EVERYDAY</span>
          <h1>
            Eat well.
            <br />
            <em>Feel</em> your best.
          </h1>
          <p>
            Track whole foods, balance daily macros, and stay attuned to your wellness rhythm.
          </p>
          <div className="auth-highlights">
            <span>
              <Sparkles size={14} aria-hidden="true" /> Daily calorie &amp; macro balance
            </span>
            <span>
              <Leaf size={14} aria-hidden="true" /> Whole-food nutrition library
            </span>
          </div>
        </div>

        <div className="auth-photo-credit">
          NOURISHMENT IS A DAILY PRACTICE <span aria-hidden="true">✳</span>
        </div>
      </div>

      <div className="auth-form-side">
        <div className="auth-card">
          <div className="mobile-auth-logo">
            <Leaf size={20} aria-hidden="true" /> nutrify.
          </div>
          <span className="eyebrow">WELCOME BACK</span>
          <h2>
            Your table
            <br />
            is waiting.
          </h2>
          <p className="auth-subtitle">Sign in to continue to your NutriFy workspace.</p>

          {noticeMessage && (
            <div className="success-message" role="status">
              <CheckCircle2 size={17} aria-hidden="true" />
              <span>{noticeMessage}</span>
            </div>
          )}

          <form onSubmit={submit} noValidate>


            <div className="auth-field">
  <label>Login as</label>

  <div className="auth-role-options">
    <label>
      <input
        type="radio"
        name="loginRole"
        value="user"
        checked={selectedRole === "user"}
        onChange={() => setSelectedRole("user")}
      />
      User
    </label>

    <label>
      <input
        type="radio"
        name="loginRole"
        value="admin"
        checked={selectedRole === "admin"}
        onChange={() => setSelectedRole("admin")}
      />
      Admin
    </label>
  </div>
</div>
            <div className="auth-field">
              <label htmlFor="login-email">Email address</label>
              <div className="input-with-icon">
                <Mail size={16} className="field-icon" aria-hidden="true" />
                <input
                  id="login-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  autocapitalize="none"
                  spellCheck="false"
                  value={form.email}
                  onChange={update}
                  onBlur={handleBlur}
                  placeholder="you@example.com"
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? "login-email-err" : undefined}
                  required
                />
              </div>
              {fieldErrors.email && (
                <span id="login-email-err" className="field-error-text">
                  {fieldErrors.email}
                </span>
              )}
            </div>

            <div className="auth-field">
              <label htmlFor="login-password">Password</label>
              <div className="input-with-icon password-field">
                <Lock size={16} className="field-icon" aria-hidden="true" />
                <input
                  id="login-password"
                  type={show ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  value={form.password}
                  onChange={update}
                  onBlur={handleBlur}
                  placeholder="Enter your password"
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? "login-password-err" : undefined}
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShow((prev) => !prev)}
                  aria-label={show ? "Hide password" : "Show password"}
                  aria-pressed={show}
                >
                  {show ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {fieldErrors.password && (
                <span id="login-password-err" className="field-error-text">
                  {fieldErrors.password}
                </span>
              )}
            </div>

            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}

            <button type="submit" className="primary-button auth-submit" disabled={busy}>
              {busy ? "Signing in..." : "Sign in to NutriFy"} <ArrowRight size={17} aria-hidden="true" />
            </button>
          </form>

          <p className="auth-switch">
            New to NutriFy? <Link to="/register">Create an account</Link>
          </p>
          <div className="auth-footnote">
            <span aria-hidden="true">✳</span> SMALL CHOICES, LASTING CHANGE
          </div>
        </div>
      </div>
    </div>
  );
}
