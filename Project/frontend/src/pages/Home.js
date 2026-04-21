import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import heroImage from "../assets/hero_image.png";
import "./Home.css";
import API_BASE_URL from "../config";

/* Typewriter hook */
function useTypewriter(words, speed = 80, pause = 1800) {
  const [display, setDisplay] = useState("");
  const [wordIdx, setWordIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = words[wordIdx % words.length];
    let timeout;

    if (!deleting && charIdx <= current.length) {
      timeout = setTimeout(() => {
        setDisplay(current.slice(0, charIdx));
        setCharIdx((c) => c + 1);
      }, speed);
    } else if (!deleting && charIdx > current.length) {
      timeout = setTimeout(() => setDeleting(true), pause);
    } else if (deleting && charIdx > 0) {
      timeout = setTimeout(() => {
        setDisplay(current.slice(0, charIdx - 1));
        setCharIdx((c) => c - 1);
      }, speed / 2);
    } else {
      setDeleting(false);
      setWordIdx((w) => (w + 1) % words.length);
    }

    return () => clearTimeout(timeout);
  }, [charIdx, deleting, wordIdx, words, speed, pause]);

  return display;
}

const ROTATING_WORDS = [
  "Fake Profiles",
  "Bot Accounts",
  "Suspicious Activity",
  "Fraudulent Identities",
];

/* ── Pre-login landing page ── */
const LandingPage = () => {
  const typed = useTypewriter(ROTATING_WORDS);

  return (
    <div className="landing-page">
      {/* Animated background orbs */}
      <div className="landing-orb orb-1" />
      <div className="landing-orb orb-2" />
      <div className="landing-orb orb-3" />

      {/* ─── HERO ─────────────────────────────────────── */}
      <section className="hero-section">
        {/* Left: Text content */}
        <div className="hero-content-col">
          <div className="hero-badge">🤖 AI-Powered Detection Engine</div>

          <h1 className="hero-headline">
            Instantly Detect<br />
            <span className="hero-typed">
              {typed}
              <span className="cursor">|</span>
            </span>
            <br />
            on Instagram
          </h1>

          <p className="hero-subtext">
            Our machine learning model analyzes 11 behavioral and metadata features
            to classify Instagram accounts as genuine or fraudulent — in seconds.
          </p>

          {/* Stat strip */}
          <div className="hero-stats">
            <div className="hero-stat">
              <span className="stat-num">11</span>
              <span className="stat-desc">Features Analyzed</span>
            </div>
            <div className="stat-divider" />
            <div className="hero-stat">
              <span className="stat-num">75%+</span>
              <span className="stat-desc">Model Accuracy</span>
            </div>
            <div className="stat-divider" />
            <div className="hero-stat">
              <span className="stat-num">&lt;2s</span>
              <span className="stat-desc">Scan Time</span>
            </div>
            <div className="stat-divider" />
            <div className="hero-stat">
              <span className="stat-num">PDF</span>
              <span className="stat-desc">Downloadable Report</span>
            </div>
          </div>

          <div className="hero-actions">
            <Link to="/login" className="btn-primary-hero">Get Started →</Link>
            <Link to="/register" className="btn-secondary-hero">Create Free Account</Link>
          </div>
        </div>

        {/* Right: Hero Image */}
        <div className="hero-image-col">
          <img
            src={heroImage}
            alt="AI fraud detection dashboard visualization"
            className="hero-img"
          />
        </div>
      </section>
    </div>
  );
};



/* ── Post-login dashboard ── */
const PostLoginDashboard = ({ userName }) => {
  const displayName = userName || "there";
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  // Live scan count — same source as Analytics page
  const [scanTotal, setScanTotal] = React.useState("…");

  React.useEffect(() => {
    fetch(`${API_BASE_URL}/analytics`)
      .then((r) => r.json())
      .then((data) => setScanTotal(data.total ?? 0))
      .catch(() => setScanTotal(0));
  }, []);

  // Quick stats (A) — real + model stats
  const stats = [
    { icon: "🔍", value: scanTotal, label: "Scans Run" },
    { icon: "🎯", value: "75%+", label: "Model Accuracy" },
    { icon: "⚡", value: "<2s", label: "Avg Scan Time" },
    { icon: "📄", value: "PDF", label: "Report Ready" },
  ];

  const actions = [
    {
      id: "scan",
      icon: "🔍",
      title: "Run a New Scan",
      desc: "Analyze an Instagram profile and get an instant fraud probability score.",
      link: "/prediction",
      cta: "Start Scan →",
    },
    {
      id: "analytics",
      icon: "📈",
      title: "View Analytics",
      desc: "Review your full scan history with charts, trends, and summary statistics.",
      link: "/analytics",
      cta: "Open Dashboard →",
    },
    {
      id: "dataset",
      icon: "🗂️",
      title: "Explore Dataset",
      desc: "Browse the training dataset used to build and validate the ML model.",
      link: "/dataset",
      cta: "View Dataset →",
    },
  ];

  return (
    <div className="dashboard-page">
      <div className="landing-orb orb-1" />
      <div className="landing-orb orb-2" />

      <div className="dashboard-content">
        {/* Greeting */}
        <div className="dashboard-greeting">
          <p className="greeting-eyebrow">Your fraud detection workspace</p>
          <h1 className="greeting-headline">
            {greeting},{" "}
            <span className="greeting-name">{displayName}</span> 👋
          </h1>
          <p className="greeting-sub">What would you like to do today?</p>
        </div>

        {/* A — Quick Stats Row */}
        <div className="dashboard-stats">
          {stats.map((s) => (
            <div className="db-stat-item" key={s.label}>
              <span className="db-stat-icon">{s.icon}</span>
              <span className="db-stat-value">{s.value}</span>
              <span className="db-stat-label">{s.label}</span>
            </div>
          ))}
        </div>

        {/* E — Prominent CTA Banner */}
        <div className="dash-cta-banner">
          <div className="dash-cta-text">
            <h2 className="dash-cta-title">Ready to detect fraud?</h2>
            <p className="dash-cta-sub">
              Scan any Instagram profile in under 2 seconds. Get an instant risk score + downloadable PDF report.
            </p>
          </div>
          <Link to="/prediction" className="dash-cta-btn">
            🔍 Run Your First Scan
          </Link>
        </div>

        {/* F — Action Cards (larger) */}
        <div className="dashboard-cards">
          {actions.map((a) => (
            <Link
              key={a.id}
              to={a.link}
              className={`dash-card dash-card--${a.id}`}
            >
              <div className="dash-card-icon">{a.icon}</div>
              <h3 className="dash-card-title">{a.title}</h3>
              <p className="dash-card-desc">{a.desc}</p>
              <span className="dash-card-cta">{a.cta}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};


/* ── Root export ── */
const Home = ({ isLoggedIn, userName }) =>
  isLoggedIn ? <PostLoginDashboard userName={userName} /> : <LandingPage />;


export default Home;
