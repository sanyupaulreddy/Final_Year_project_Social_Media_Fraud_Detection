import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Auth.css";
import API_BASE_URL from "../config";

const Login = ({ onLogin }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please enter both your email and password.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        onLogin(data);
        navigate("/dashboard");
      } else {
        setError(data.error || "Invalid credentials. Please try again.");
      }
    } catch {
      setError("Could not connect to the server. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* ── Left Brand Panel ── */}
      <div className="auth-brand-panel">
        <div className="auth-brand-content">
          <div className="auth-brand-logo">
            <div className="auth-brand-icon">🛡️</div>
            <div>
              <div className="auth-brand-name">Social Media Fraud Detection</div>
              <div className="auth-brand-tagline">AI-Powered Security &amp; Trust</div>
            </div>
          </div>

          <h1 className="auth-brand-heading">
            Detect Fake Profiles<br />
            with <span>AI Precision</span>
          </h1>

          <p className="auth-brand-subtext">
            Our machine learning engine analyzes account behavior, metadata, and
            engagement patterns to flag suspicious Instagram profiles instantly.
          </p>

          <div className="auth-features">
            <div className="auth-feature-item">
              <div className="auth-feature-dot"></div>
              Real-time behavioral analysis
            </div>
            <div className="auth-feature-item">
              <div className="auth-feature-dot"></div>
              AI-generated fraud probability score
            </div>
            <div className="auth-feature-item">
              <div className="auth-feature-dot"></div>
              Downloadable PDF report for each scan
            </div>
            <div className="auth-feature-item">
              <div className="auth-feature-dot"></div>
              Personal analytics dashboard
            </div>
          </div>
        </div>
      </div>

      {/* ── Right Form Panel ── */}
      <div className="auth-form-panel">
        <div className="auth-form-card">
          <div className="auth-form-header">
            <p className="auth-form-eyebrow">Welcome back</p>
            <h2 className="auth-form-title">Sign in to your account</h2>
            <p className="auth-form-subtitle">
              Enter your credentials to access the detection dashboard.
            </p>
          </div>

          <div className="auth-divider"></div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {error && <div className="auth-error-banner">⚠ {error}</div>}

            <div className="auth-field">
              <label className="auth-label">Email Address</label>
              <div className="auth-input-wrap">
                <input
                  id="login-email"
                  className={`auth-input ${error ? "error" : ""}`}
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(""); }}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="auth-field">
              <label className="auth-label">Password</label>
              <div className="auth-input-wrap">
                <input
                  id="login-password"
                  className={`auth-input has-icon ${error ? "error" : ""}`}
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(""); }}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="auth-pw-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            <button
              id="login-submit"
              type="submit"
              className="auth-submit-btn"
              disabled={loading}
            >
              {loading ? (
                <><div className="btn-spinner"></div> Signing in…</>
              ) : (
                "Sign In →"
              )}
            </button>
          </form>

          <div className="auth-form-footer">
            Don't have an account?
            <Link to="/register">Create Account</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
