import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Calendar,
  Eye,
  EyeOff,
  Leaf,
  Lock,
  Mail,
  Ruler,
  Scale,
  Sparkles,
  Sprout,
  User
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";
import authHarvestImg from "../assets/auth-harvest.jpg";
import "../styles/auth.css";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const { token, user, isAdmin, register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    age: "",
    height: "",
    weight: "",
    role: "user"
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (token && user?.id) {
    return <Navigate to={isAdmin ? "/admin" : "/"} replace />;
  }

  const validateField = (name, value) => {
    switch (name) {
      case "name":
        if (!value.trim()) return "Name is required.";
        if (value.trim().length < 2) return "Name must be at least 2 characters.";
        return "";
      case "email":
        if (!value.trim()) return "Email address is required.";
        if (!EMAIL_REGEX.test(value.trim())) return "Please enter a valid email address.";
        return "";
      case "password":
        if (!value) return "Password is required.";
        if (value.length < 8) return "Password must be at least 8 characters.";
        return "";
      case "age": {
        const n = Number(value);
        if (!value) return "Age is required.";
        if (!Number.isFinite(n) || n < 16 || n > 120) return "Age must be 16 or older.";
        return "";
      }
      case "height": {
        const n = Number(value);
        if (!value) return "Height (cm) is required.";
        if (!Number.isFinite(n) || n < 50 || n > 260) return "Enter height in cm (50–260).";
        return "";
      }
      case "weight": {
        const n = Number(value);
        if (!value) return "Weight (kg) is required.";
        if (!Number.isFinite(n) || n < 20 || n > 350) return "Enter weight in kg (20–350).";
        return "";
      }
      default:
        return "";
    }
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

    const keys = ["name", "email", "password", "age", "height", "weight"];
    const errors = {};
    keys.forEach((key) => {
      const msg = validateField(key, form[key]);
      if (msg) errors[key] = msg;
    });

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setBusy(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        age: Number(form.age),
        height: Number(form.height),
        weight: Number(form.weight),
        role: "user"
      });
      navigate("/login", {
        replace: true,
        state: { message: "Account created successfully. Please sign in." }
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <div
        className="auth-visual register-visual"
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
          <span className="eyebrow light-eyebrow">BEGIN WITH ONE BITE</span>
          <h1>
            A little care
            <br />
            goes a <em>long</em> way.
          </h1>
          <p>Create your profile to start logging meals, calories, and daily macros.</p>
          <div className="auth-highlights">
            <span>
              <Sparkles size={14} aria-hidden="true" /> Personalized meal tracking
            </span>
            <span>
              <Leaf size={14} aria-hidden="true" /> 13+ tracked micronutrients
            </span>
          </div>
        </div>
        <div className="auth-photo-credit">
          YOUR WELLNESS, YOUR WAY <span aria-hidden="true">✳</span>
        </div>
      </div>

      <div className="auth-form-side">
        <div className="auth-card auth-card-wide">
          <div className="mobile-auth-logo">
            <Sprout size={20} aria-hidden="true" /> nutrify.
          </div>
          <span className="eyebrow">JOIN THE TABLE</span>
          <h2>
            Make room
            <br />
            for better.
          </h2>
          <p className="auth-subtitle">Create your NutriFy account in less than a minute.</p>

          <form onSubmit={submit} noValidate>
            <div className="auth-field">
  <label>Register as</label>

  <div className="auth-role-options">
    <label>
      <input
        type="radio"
        name="role"
        value="user"
        checked={form.role === "user"}
        onChange={update}
      />
      User
    </label>

    <label>
      <input
        type="radio"
        name="role"
        value="admin"
        checked={form.role === "admin"}
        onChange={update}
      />
      Admin
    </label>
  </div>
</div>
            <div className="auth-field">
              <label htmlFor="reg-name">Full name</label>
              <div className="input-with-icon">
                <User size={16} className="field-icon" aria-hidden="true" />
                <input
                  id="reg-name"
                  name="name"
                  autoComplete="name"
                  value={form.name}
                  onChange={update}
                  onBlur={handleBlur}
                  placeholder="Your full name"
                  aria-invalid={Boolean(fieldErrors.name)}
                  required
                />
              </div>
              {fieldErrors.name && <span className="field-error-text">{fieldErrors.name}</span>}
            </div>

            <div className="auth-field">
              <label htmlFor="reg-email">Email address</label>
              <div className="input-with-icon">
                <Mail size={16} className="field-icon" aria-hidden="true" />
                <input
                  id="reg-email"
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
                  required
                />
              </div>
              {fieldErrors.email && <span className="field-error-text">{fieldErrors.email}</span>}
            </div>

            <div className="auth-field">
              <label htmlFor="reg-password">Create password</label>
              <div className="input-with-icon password-field">
                <Lock size={16} className="field-icon" aria-hidden="true" />
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="new-password"
                  value={form.password}
                  onChange={update}
                  onBlur={handleBlur}
                  placeholder="At least 8 characters"
                  minLength={8}
                  aria-invalid={Boolean(fieldErrors.password)}
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {fieldErrors.password && <span className="field-error-text">{fieldErrors.password}</span>}
            </div>

            <div className="auth-metrics-row">
              <div className="auth-field">
                <label htmlFor="reg-age">Age (16+)</label>
                <div className="input-with-icon">
                  <Calendar size={15} className="field-icon" aria-hidden="true" />
                  <input
                    id="reg-age"
                    type="number"
                    name="age"
                    min="16"
                    max="120"
                    value={form.age}
                    onChange={update}
                    onBlur={handleBlur}
                    placeholder="24"
                    aria-invalid={Boolean(fieldErrors.age)}
                    required
                  />
                </div>
                {fieldErrors.age && <span className="field-error-text">{fieldErrors.age}</span>}
              </div>

              <div className="auth-field">
                <label htmlFor="reg-height">Height (cm)</label>
                <div className="input-with-icon">
                  <Ruler size={15} className="field-icon" aria-hidden="true" />
                  <input
                    id="reg-height"
                    type="number"
                    name="height"
                    min="50"
                    max="260"
                    step="0.1"
                    value={form.height}
                    onChange={update}
                    onBlur={handleBlur}
                    placeholder="170"
                    aria-invalid={Boolean(fieldErrors.height)}
                    required
                  />
                </div>
                {fieldErrors.height && <span className="field-error-text">{fieldErrors.height}</span>}
              </div>

              <div className="auth-field">
                <label htmlFor="reg-weight">Weight (kg)</label>
                <div className="input-with-icon">
                  <Scale size={15} className="field-icon" aria-hidden="true" />
                  <input
                    id="reg-weight"
                    type="number"
                    name="weight"
                    min="20"
                    max="350"
                    step="0.1"
                    value={form.weight}
                    onChange={update}
                    onBlur={handleBlur}
                    placeholder="65"
                    aria-invalid={Boolean(fieldErrors.weight)}
                    required
                  />
                </div>
                {fieldErrors.weight && <span className="field-error-text">{fieldErrors.weight}</span>}
              </div>
            </div>

            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}

            <button type="submit" className="primary-button auth-submit" disabled={busy}>
              {busy ? "Creating account..." : "Create my account"} <ArrowRight size={17} aria-hidden="true" />
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
          <div className="auth-footnote">
            <span aria-hidden="true">✳</span> SMALL CHOICES, LASTING CHANGE
          </div>
        </div>
      </div>
    </div>
  );
}
