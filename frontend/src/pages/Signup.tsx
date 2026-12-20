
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
  ScanEye,
  ShieldCheck,
  Sun,
  Brain,
  Dna,
  Sparkles,
  UserRound,
  Mail,
  LockKeyhole,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./Auth.css";

type AuthTheme = "light" | "dark";

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [theme, setTheme] = useState<AuthTheme>(() => {
    try {
      const saved = localStorage.getItem("vitalens-auth-theme");
      if (saved === "light" || saved === "dark") return saved;

      return window.matchMedia("(prefers-color-scheme: light)").matches
        ? "light"
        : "dark";
    } catch {
      return "dark";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("vitalens-auth-theme", theme);
    } catch {
      // Storage unavailable
    }
  }, [theme]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (fullName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match. Please check again.");
      return;
    }

    setSubmitting(true);

    try {
      await signup(fullName.trim(), email.trim(), password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Account creation failed."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-login-page" data-theme={theme}>
      {/* LEFT VISUAL PANEL */}
      <section
        className="auth-login-visual"
        aria-label="VitaLens AI introduction"
      >
        <div className="auth-login-brand">
          <span className="auth-login-brand-icon">
            <ScanHeart size={27} strokeWidth={1.8} />
          </span>

          <span>
            VitaLens <b>AI</b>
            <small>HEALTH INTELLIGENCE</small>
          </span>
        </div>

        <div className="auth-login-hero">
          <span className="auth-login-eyebrow">
            <i /> YOUR HEALTH, IN FOCUS
          </span>

          <h1>
            Begin your<br />
            <span>health journey.</span>
          </h1>

          <p className="auth-login-lead">
            Create your personal VitaLens AI workspace and bring
            health assessments, intelligent screening and insights
            together in one secure place.
          </p>

          <div className="auth-login-anatomy">
            <div className="auth-login-image-glow" />

            <img
              className="auth-login-medical-image"
              src="/vitalens-login-hero.png"
              alt="Futuristic medical AI human anatomy visualization"
            />

            <div className="auth-login-orbit auth-login-orbit-a" />
            <div className="auth-login-orbit auth-login-orbit-b" />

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

            <div className="auth-login-floating-bottom">
              <span><Brain size={15} /> AI Analysis</span>
              <span><Dna size={15} /> Health Insights</span>
              <span><Activity size={15} /> Risk Screening</span>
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
          <span className="auth-login-creator-credit">
            Designed & Developed by <strong>MOHD SAMI</strong>
            <span>All rights reserved.</span>
          </span>
        </div>
      </section>

      {/* RIGHT SIGNUP PANEL */}
      <section className="auth-login-panel">
        <header className="auth-login-topbar">
          <span className="auth-login-mobile-brand">
            VitaLens <b>AI</b>
          </span>

          <button
            type="button"
            className="auth-login-theme-toggle"
            onClick={() =>
              setTheme(current =>
                current === "dark" ? "light" : "dark"
              )
            }
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {theme === "dark" ? (
              <Sun size={16} />
            ) : (
              <Moon size={16} />
            )}
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
        </header>

        <div className="auth-login-card auth-signup-card">
          <div className="auth-login-card-mark">
            <Sparkles size={24} />
          </div>

          <div className="auth-login-kicker">JOIN VITALENS AI</div>

          <h2>Create your account.</h2>

          <p className="auth-login-subtitle">
            Start your personal health intelligence journey.
          </p>

          <form className="auth-login-form" onSubmit={handleSubmit}>
            {/* FULL NAME */}
            <div className="auth-login-field">
              <label htmlFor="signup-name">Full name</label>

              <div className="auth-signup-input-wrap">
                <UserRound size={17} />

                <input
                  id="signup-name"
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={event => setFullName(event.target.value)}
                  minLength={2}
                  maxLength={150}
                  autoComplete="name"
                  required
                />
              </div>
            </div>

            {/* EMAIL */}
            <div className="auth-login-field">
              <label htmlFor="signup-email">Email address</label>

              <div className="auth-signup-input-wrap">
                <Mail size={17} />

                <input
                  id="signup-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={event => setEmail(event.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div className="auth-login-field">
              <div className="auth-login-label-row">
                <label htmlFor="signup-password">Password</label>
                <span>Minimum 8 characters</span>
              </div>

              <div className="auth-login-password-wrap auth-signup-password">
                <LockKeyhole size={17} />

                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a strong password"
                  value={password}
                  onChange={event => setPassword(event.target.value)}
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(value => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </div>
            </div>

            {/* CONFIRM PASSWORD */}
            <div className="auth-login-field">
              <label htmlFor="signup-confirm-password">
                Confirm password
              </label>

              <div className="auth-login-password-wrap auth-signup-password">
                <LockKeyhole size={17} />

                <input
                  id="signup-confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={event => setConfirmPassword(event.target.value)}
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(value => !value)
                  }
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="auth-login-error" role="alert">
                {error}
              </div>
            )}

            <button
              className="auth-login-submit"
              type="submit"
              disabled={submitting}
            >
              <span>
                {submitting ? "Creating your account..." : "Create account"}
              </span>

              {!submitting && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="auth-login-divider">
            <span />
            <small>YOUR HEALTH, YOUR SPACE</small>
            <span />
          </div>

          <div className="auth-login-signup">
            Already have an account?
            <Link to="/login">
              Sign in <ArrowRight size={13} />
            </Link>
          </div>

          <div className="auth-login-security">
            <ShieldCheck size={15} />
            Your account is protected by secure authentication.
          </div>
        </div>

        <footer className="auth-login-panel-footer">
          VitaLens AI is an educational screening platform, not a medical diagnosis.
        </footer>
      </section>
    </main>
  );
}
