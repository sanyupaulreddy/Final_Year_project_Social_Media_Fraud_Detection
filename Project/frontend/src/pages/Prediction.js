import React, { useState, useRef, useEffect } from "react";
import "./Prediction.css";
import API_BASE_URL from "../config";

const INITIAL_INPUT = {
  username: "",
  fullname: "",
  descriptionLevel: "none",
  profilePic: "yes",
  externalURL: "no",
  privateAcc: "no",
  posts: "",
  followers: "",
  follows: ""
};

const SCAN_PHASES = [
  "Initializing deep scan…",
  "Analyzing username patterns…",
  "Evaluating follower ratios…",
  "Cross-referencing behavioral signals…",
  "Running fraud detection model…",
  "Compiling risk assessment…"
];

const Prediction = ({ userEmail, setLastPrediction }) => {
  const [userInput, setUserInput] = useState(INITIAL_INPUT);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanPhase, setScanPhase] = useState("");
  const [error, setError] = useState("");

  const resultRef = useRef(null);

  useEffect(() => {
    if (result && resultRef.current) {
      setTimeout(() => {
        resultRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    }
  }, [result]);

  const handleChange = (e) => {
    setUserInput({ ...userInput, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const getDescriptionLength = (level) => {
    switch (level) {
      case "short": return 50;
      case "medium": return 150;
      case "long": return 300;
      default: return 0;
    }
  };

  const startScan = async () => {
    if (scanning || loading) return;
    if (!userInput.username || !userInput.fullname || !userInput.posts || !userInput.followers || !userInput.follows) {
      setError("Please fill in all required fields before scanning.");
      return;
    }
    setError("");
    setLoading(true);
    setScanning(true);
    setScanProgress(0);
    setScanPhase(SCAN_PHASES[0]);
    setResult(null);

    let step = 0;
    const phaseInterval = setInterval(() => {
      step++;
      if (step < SCAN_PHASES.length) setScanPhase(SCAN_PHASES[step]);
    }, 200);

    const progressInterval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) { clearInterval(progressInterval); return 100; }
        return prev + 2;
      });
    }, 20);

    const modelInput = prepareModelInput();
    try {
      const response = await fetch(`${API_BASE_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...modelInput, user_email: userEmail })
      });
      const data = await response.json();
      setTimeout(() => {
        clearInterval(phaseInterval);
        clearInterval(progressInterval);
        setScanProgress(100);
        setResult(data);
        setLastPrediction({ input: userInput, result: data });
        setScanning(false);
        setLoading(false);
      }, 500);
    } catch (err) {
      clearInterval(phaseInterval);
      clearInterval(progressInterval);
      setScanning(false);
      setLoading(false);
      setError("Could not connect to the analysis engine. Please ensure the backend server is running.");
    }
  };

  const prepareModelInput = () => {
    const { username, fullname } = userInput;
    const countDigits = (str) => (str.match(/\d/g) || []).length;
    return {
      "profile pic": userInput.profilePic === "yes" ? 1 : 0,
      "nums/length username": username.length ? countDigits(username) / username.length : 0,
      "fullname words": fullname.trim() ? fullname.trim().split(/\s+/).length : 0,
      "nums/length fullname": fullname.length ? countDigits(fullname) / fullname.length : 0,
      "name==username": fullname.toLowerCase() === username.toLowerCase() ? 1 : 0,
      "description length": getDescriptionLength(userInput.descriptionLevel),
      "external URL": userInput.externalURL === "yes" ? 1 : 0,
      "private": userInput.privateAcc === "yes" ? 1 : 0,
      "#posts": Number(userInput.posts),
      "#followers": Number(userInput.followers),
      "#follows": Number(userInput.follows)
    };
  };

  const handleReset = () => {
    setResult(null);
    setUserInput(INITIAL_INPUT);
    setScanProgress(0);
    setScanPhase("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDownloadReport = async () => {
    if (!result) return;
    try {
      const modelInput = prepareModelInput();
      const response = await fetch(`${API_BASE_URL}/download_report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...modelInput, ...result, username: userInput.username, fullname: userInput.fullname })
      });
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `SMFD_Report_${userInput.username}.pdf`;
        a.click();
      }
    } catch (err) {
      console.error("Report generation failed.", err);
    }
  };

  const isGenuine = result && result.risk_level.includes("Genuine");
  const isSuspicious = result && result.risk_level.includes("Suspicious");

  return (
    <div className={`prediction-wrapper ${result ? "has-result" : ""}`}>
      <div className="lab-overlay" />
      <div className="grid-bg" aria-hidden="true" />

      <div className="prediction-container">

        {/* ── Header ── */}
        <header className="analysis-header">
          <h1>Deep Account Scanner</h1>
        </header>

        {/* ── Input Card ── */}
        <div className="analysis-card glass-panel interactive">
          <h3 className="card-title">Account Parameters</h3>

          {/* Row 1 — Username + Display Name */}
          <div className="input-row two-col">
            <div className="input-group">
              <label htmlFor="username"><span className="ficon">@</span> Username</label>
              <input id="username" name="username" placeholder="e.g. john_doe99"
                value={userInput.username} onChange={handleChange} autoComplete="off" />
            </div>
            <div className="input-group">
              <label htmlFor="fullname"><span className="ficon">👤</span> Display Name</label>
              <input id="fullname" name="fullname" placeholder="e.g. John Doe"
                value={userInput.fullname} onChange={handleChange} />
            </div>
          </div>

          {/* Row 2 — Posts / Followers / Following */}
          <div className="input-row three-col">
            <div className="input-group">
              <label htmlFor="posts"><span className="ficon">📸</span> Post Count</label>
              <input id="posts" type="number" name="posts" placeholder="0"
                min="0" value={userInput.posts} onChange={handleChange} />
            </div>
            <div className="input-group">
              <label htmlFor="followers"><span className="ficon">👥</span> Followers</label>
              <input id="followers" type="number" name="followers" placeholder="0"
                min="0" value={userInput.followers} onChange={handleChange} />
            </div>
            <div className="input-group">
              <label htmlFor="follows"><span className="ficon">➕</span> Following</label>
              <input id="follows" type="number" name="follows" placeholder="0"
                min="0" value={userInput.follows} onChange={handleChange} />
            </div>
          </div>

          {/* Divider */}
          <div className="input-divider"><span>Profile Characteristics</span></div>

          {/* Row 3 — Bio + Profile Pic */}
          <div className="input-row two-col">
            <div className="input-group">
              <label htmlFor="descriptionLevel"><span className="ficon">📝</span> Bio Complexity</label>
              <select id="descriptionLevel" name="descriptionLevel"
                value={userInput.descriptionLevel} onChange={handleChange}>
                <option value="none">Empty Bio</option>
                <option value="short">Short — Professional</option>
                <option value="medium">Detailed — Human</option>
                <option value="long">Extended — Influencer</option>
              </select>
            </div>
            <div className="input-group">
              <label htmlFor="profilePic"><span className="ficon">🖼️</span> Profile Picture</label>
              <select id="profilePic" name="profilePic"
                value={userInput.profilePic} onChange={handleChange}>
                <option value="yes">Avatar Present</option>
                <option value="no">Anonymous / Blank</option>
              </select>
            </div>
          </div>

          {/* Row 4 — External Link + Privacy */}
          <div className="input-row two-col">
            <div className="input-group">
              <label htmlFor="externalURL"><span className="ficon">🔗</span> External Link</label>
              <select id="externalURL" name="externalURL"
                value={userInput.externalURL} onChange={handleChange}>
                <option value="no">No External Link</option>
                <option value="yes">Contains URL</option>
              </select>
            </div>
            <div className="input-group">
              <label htmlFor="privateAcc"><span className="ficon">🔒</span> Privacy State</label>
              <select id="privateAcc" name="privateAcc"
                value={userInput.privateAcc} onChange={handleChange}>
                <option value="no">Public Profile</option>
                <option value="yes">Private Profile</option>
              </select>
            </div>
          </div>
        </div>

        {/* ── Error Banner ── */}
        {error && (
          <div className="prediction-error-banner" role="alert">
            <span>⚠</span> {error}
          </div>
        )}

        {/* ── Scan / Scanner ── */}
        <div className="action-control">
          {!scanning && !result && (
            <button className="scan-trigger" onClick={startScan} disabled={scanning}>
              <span className="btn-icon">⚡</span> Initialize Deep Scan
            </button>
          )}
          {scanning && (
            <div className="scanner-ui">
              <div className="scanner-line-container">
                <div className="scanner-line" />
              </div>
              <p className="scanner-text">{scanPhase}</p>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${scanProgress}%` }} />
              </div>
              <p className="progress-pct">{scanProgress}%</p>
            </div>
          )}
        </div>

        {/* ── Result Card ── */}
        {result && (
          <div
            ref={resultRef}
            className={`assessment-result ${isGenuine ? "low-risk" : isSuspicious ? "med-risk" : "high-risk"}`}
          >
            <div className="result-header">
              <div className="result-verdict">
                <span className="verdict-icon">
                  {isGenuine ? "✅" : isSuspicious ? "⚠️" : "🚨"}
                </span>
                <div>
                  <p className="verdict-label">Risk Assessment</p>
                  <h2>{result.risk_level}</h2>
                </div>
              </div>
              <div className="risk-score">
                <span className="score-val">{result.probability}%</span>
                <span className="score-label">Fraud Probability</span>
              </div>
            </div>

            <div className="probability-bar-wrap">
              <div className="probability-bar">
                <div className="probability-fill" style={{ width: `${result.probability}%` }} />
              </div>
              <span className="prob-low">0% Safe</span>
              <span className="prob-high">100% Fraud</span>
            </div>

            <p className="expert-message">{result.message}</p>

            {result.ai_insight && (
              <div className="ai-insight-box">
                <div className="insight-header">
                  <span className="ai-badge">🤖 AI-Powered Insight</span>
                </div>
                <p className="insight-text">{result.ai_insight}</p>
              </div>
            )}

            <div className="result-actions">
              <button className="reset-btn" onClick={handleReset}>↩ New Analysis</button>
              <button className="download-cta" onClick={handleDownloadReport}>
                📄 Download Full Report
              </button>
            </div>
          </div>
        )}

      </div>{/* /prediction-container */}
    </div>
  );
};

export default Prediction;
