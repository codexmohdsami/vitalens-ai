
import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  Eye,
  EyeOff,
  HeartPulse,
  Moon,
  ScanHeart,
  ShieldCheck,
  Sun,
  Brain,
  ScanEye,
  Dna,
  Sparkles,
  Server,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./Auth.css";

type AuthTheme = "light" | "dark";
type BackendStatus = "checking" | "online" | "offline";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [backendStatus, setBackendStatus] =
    useState<BackendStatus>("checking");

  const [theme, setTheme] = useState<AuthTheme>(() => {
    try {
      const saved = localStorage.getItem("vitalens-auth-theme");

      if (saved === "light" || saved === "dark") {
        return saved;
      }

      return window.matchMedia("(prefers-color-scheme: light)").matches
        ? "light"
        : "dark";
    } catch {
      return "dark";
    }
  });

  // Save selected appearance
  useEffect(() => {
    try {
      localStorage.setItem("vitalens-auth-theme", theme);
    } catch {
      // Storage unavailable
    }
  }, [theme]);

  // Backend server health status
  useEffect(() => {
    let active = true;

    const checkBackend = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8000/docs", {
          method: "GET",
          cache: "no-store",
        });

        if (active) {
          setBackendStatus(response.ok ? "online" : "offline");
        }
      } catch {
        if (active) {
          setBackendStatus("offline");
        }
      }
    };

    void checkBackend();

    const interval = window.setInterval(() => {
      void checkBackend();
    }, 10000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  // Login handler - existing authentication preserved
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      await login(email.trim(), password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Login failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-login-page" data-theme={theme}>
      {/* LEFT MEDICAL VISUAL PANEL */}
      <section className="auth-login-visual">

        <div className="auth-login-brand">
          <span className="auth-login-brand-icon">
            <ScanHeart size={27} />
          </span>

          <span>
            VitaLens <b>AI</b>
            <small>HEALTH INTELLIGENCE</small>
          </span>
        </div>

        <div className="auth-login-hero">

          <span className="auth-login-eyebrow">
            <i />
            NEXT-GENERATION HEALTH INTELLIGENCE
          </span>

          <h1>
            Your health.
            <br />
            <span>In a new light.</span>
          </h1>

          <p className="auth-login-lead">
            Understand your health better with AI-powered screening,
            intelligent insights and a unified health workspace.
          </p>

          {/* MEDICAL GRAPHIC */}
          <div className="auth-login-anatomy">

            <div className="auth-login-image-glow" />

            <div className="auth-login-grid-overlay" />

            <img
              className="auth-login-medical-image"
              src="/vitalens-login-hero.png"
              alt="VitaLens AI medical anatomy visualization"
            />

            <div className="auth-login-orbit auth-login-orbit-a" />
            <div className="auth-login-orbit auth-login-orbit-b" />

            {/* HEART CARD */}
            <div className="auth-login-float-card auth-login-float-left">
              <span className="auth-login-float-icon">
                <HeartPulse size={17} />
              </span>

              <span>
                <b>Heart Intelligence</b>
                <small>Cardiac screening</small>
              </span>

              <i />
            </div>

            {/* RETINA CARD */}
            <div className="auth-login-float-card auth-login-float-right">
              <span className="auth-login-float-icon">
                <ScanEye size={17} />
              </span>

              <span>
                <b>Retinal Analysis</b>
                <small>AI image screening</small>
              </span>

              <i />
            </div>

            {/* BOTTOM FEATURES */}
            <div className="auth-login-floating-bottom">
              <span>
                <Brain size={15} />
                AI Analysis
              </span>

              <span>
                <Dna size={15} />
                Health Insights
              </span>

              <span>
                <Activity size={15} />
                Risk Screening
              </span>
            </div>
          </div>

          <div className="auth-login-trust">
            <ShieldCheck size={15} />
            Your health information, organized in one secure workspace.
          </div>
        </div>

        <div className="auth-login-visual-footer">
          <span>© 2026 VitaLens AI</span>
          <span>Health intelligence, made approachable.</span>
        </div>
      </section>

      {/* RIGHT LOGIN PANEL */}
      <section className="auth-login-panel">

        <header className="auth-login-topbar">

          <span className="auth-login-mobile-brand">
            VitaLens <b>AI</b>
          </span>

          {/* BACKEND STATUS */}
          
<div
  className={`auth-backend-status ${backendStatus}`}
  title="VitaLens system connectivity"
>
  <span className="auth-backend-dot" />
  <Server size={14} />
  <span>
    {backendStatus === "online"
      ? "System Online"
      : backendStatus === "offline"
        ? "System Offline"
        : "Checking System"}
  </span>
</div>

          {/* THEME TOGGLE */}
          <button
            type="button"
            className="auth-login-theme-toggle"
            onClick={() =>
              setTheme(current =>
                current === "dark" ? "light" : "dark"
              )
            }
            aria-label="Toggle appearance"
          >
            {theme === "dark" ? (
              <Sun size={16} />
            ) : (
              <Moon size={16} />
            )}

            {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
        </header>

        {/* LOGIN CARD */}
        <div className="auth-login-card">

          <div className="auth-login-card-mark">
            <Sparkles size={24} />
          </div>

          <div className="auth-login-kicker">
            WELCOME BACK
          </div>

          <h2>Welcome back.</h2>

          <p className="auth-login-subtitle">
            Sign in to continue your health intelligence journey.
          </p>

          <form className="auth-login-form" onSubmit={handleSubmit}>

            {/* EMAIL */}
            <div className="auth-login-field">
              <label htmlFor="login-email">
                Email address
              </label>

              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={event => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
            </div>

            {/* PASSWORD */}
            <div className="auth-login-field">

              <div className="auth-login-label-row">
                <label htmlFor="login-password">
                  Password
                </label>

                <span>
                  Keep your account secure
                </span>
              </div>

              <div className="auth-login-password-wrap">

                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={event => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(value => !value)
                  }
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </div>
            </div>

            {/* ERROR */}
            {error && (
              <div className="auth-login-error" role="alert">
                {error}
              </div>
            )}

            {/* SUBMIT */}
            <button
              className="auth-login-submit"
              type="submit"
              disabled={submitting}
            >
              <span>
                {submitting
                  ? "Signing in..."
                  : "Sign in to dashboard"}
              </span>

              {!submitting && <ArrowRight size={18} />}
            </button>

          </form>

          <div className="auth-login-divider">
            <span />
            <small>YOUR HEALTH, YOUR SPACE</small>
            <span />
          </div>

          {/* SIGNUP */}
          <div className="auth-login-signup">
            Don't have an account?

            <Link to="/signup">
              Create account
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="auth-login-security">
            <ShieldCheck size={15} />
            Your credentials are protected by secure authentication.
          </div>

        </div>

        
<footer className="auth-login-visual-footer">
  <span>© 2026 VitaLens AI</span>
  <span>Health intelligence, made approachable.</span>
  <span className="auth-login-creator-credit">
    Designed & Developed by <strong>MOHD SAMI</strong>
    <span>All rights reserved.</span>
  </span>
</footer>


      </section>
    </main>
  );
}
