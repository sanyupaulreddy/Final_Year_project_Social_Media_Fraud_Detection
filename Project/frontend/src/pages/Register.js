import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Auth.css";
import API_BASE_URL from "../config";

const Register = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!username || !email || !password) {
      setError("All fields are required to create an account.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess("Account created! Redirecting to login…");
        setTimeout(() => navigate("/login"), 1800);
      } else {
        setError(data.error || "Registration failed. Please try again.");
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
            Join the AI-Powered<br />
            <span>Fraud Defense</span> Network
          </h1>

          <p className="auth-brand-subtext">
            Create a free account to start scanning Instagram profiles, access
            your personal analytics dashboard, and download detailed PDF reports.
          </p>

          <div className="auth-features">
            <div className="auth-feature-item">
              <div className="auth-feature-dot"></div>
              Free account — no credit card required
            </div>
            <div className="auth-feature-item">
              <div className="auth-feature-dot"></div>
              Unlimited profile scans
            </div>
            <div className="auth-feature-item">
              <div className="auth-feature-dot"></div>
              Full scan history in your dashboard
            </div>
            <div className="auth-feature-item">
              <div className="auth-feature-dot"></div>
              AI-powered insight on every result
            </div>
          </div>
        </div>
      </div>

      {/* ── Right Form Panel ── */}
      <div className="auth-form-panel">
        <div className="auth-form-card">
          <div className="auth-form-header">
            <p className="auth-form-eyebrow">Get started</p>
            <h2 className="auth-form-title">Create your account</h2>
            <p className="auth-form-subtitle">
              Set up your profile and start detecting fake accounts today.
            </p>
          </div>

          <div className="auth-divider"></div>

          <form className="auth-form" onSubmit={handleRegister} noValidate>
            {error && <div className="auth-error-banner">⚠ {error}</div>}
            {success && <div className="auth-success-banner">✓ {success}</div>}

            <div className="auth-field">
              <label className="auth-label">Username</label>
              <div className="auth-input-wrap">
                <input
                  id="register-username"
                  className={`auth-input ${error ? "error" : ""}`}
                  type="text"
                  placeholder="Choose a unique handle"
                  value={username}
                  onChange={(e) => { setUsername(e.target.value); setError(""); }}
                  autoComplete="username"
                />
              </div>
            </div>

            <div className="auth-field">
              <label className="auth-label">Email Address</label>
              <div className="auth-input-wrap">
                <input
                  id="register-email"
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
                  id="register-password"
                  className={`auth-input has-icon ${error ? "error" : ""}`}
                  type={showPassword ? "text" : "password"}
                  placeholder="Min. 6 characters"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(""); }}
                  autoComplete="new-password"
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
              id="register-submit"
              type="submit"
              className="auth-submit-btn"
              disabled={loading || !!success}
            >
              {loading ? (
                <><div className="btn-spinner"></div> Creating Account…</>
              ) : (
                "Create Account →"
              )}
            </button>
          </form>

          <div className="auth-form-footer">
            Already have an account?
            <Link to="/login">Sign In</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
