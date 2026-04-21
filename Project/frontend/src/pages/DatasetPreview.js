import React from "react";
import "./DatasetPreview.css";

const DatasetPreview = () => {
  const sampleData = [
    {
      profilePic: 1,
      usernameRatio: 0.12,
      posts: 145,
      followers: 2450,
      follows: 180,
      fake: 0
    },
    {
      profilePic: 0,
      usernameRatio: 0.65,
      posts: 2,
      followers: 12,
      follows: 1250,
      fake: 1
    },
    {
      profilePic: 1,
      usernameRatio: 0.0,
      posts: 89,
      followers: 950,
      follows: 340,
      fake: 0
    },
    {
      profilePic: 0,
      usernameRatio: 0.88,
      posts: 0,
      followers: 5,
      follows: 2300,
      fake: 1
    }
  ];

  const features = [
    {
      title: "Profile Picture",
      icon: "🖼️",
      desc: "Indicates if the account has an avatar. Bots often skip this setup step.",
      tag: "Binary"
    },
    {
      title: "Digit Ratio",
      icon: "🔢",
      desc: "Ratio of numbers in the username. High ratios often signal automated names.",
      tag: "Numeric"
    },
    {
      title: "Post Count",
      icon: "💾",
      desc: "Activity frequency. Real users typically have consistent posting history.",
      tag: "Quantity"
    },
    {
      title: "Followers",
      icon: "👥",
      desc: "Community reach. Fake accounts struggle to gain organic followers.",
      tag: "Social"
    },
    {
      title: "Following",
      icon: "🔗",
      desc: "Aggressive following behavior is a key indicator of 'Follow-back' bots.",
      tag: "Social"
    },
    {
      title: "Account Type",
      icon: "⚖️",
      desc: "The final prediction: Genuine (Human-led) vs Fraudulent (Automated).",
      tag: "Result"
    }
  ];

  return (
    <div className="dataset-container">
      <header className="dataset-header">
        <div className="badge-banner">Research Repository</div>
        <h2>Dataset Architecture</h2>
        <p className="subtitle">
          An overview of the behavioral signatures and feature engineering used to train our detection engine.
        </p>
      </header>

      <div className="content-grid">
        {/* Left Section: Context & Research */}
        <section className="context-section">
          <div className="glass-card main-info">
            <h3 className="gradient-text">Context & methodology</h3>
            <p>
              The detection model is built upon a curated repository of social media patterns.
              Each record represents an account's digital footprint, capturing the fine line between
              organic human activity and automated bot orchestration.
            </p>
            <div className="meta-info">
              <div className="meta-item">
                <span className="meta-label">Total Volume</span>
                <span className="meta-value">5,000 Records</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Model Focus</span>
                <span className="meta-value">Behavioral Intelligence</span>
              </div>
            </div>
            <div className="research-tip">
              <strong>Note:</strong> Data has been anonymized and synthetically balanced for optimal training stability.
            </div>
          </div>
        </section>

        {/* Right Section: Feature Breakdown */}
        <section className="features-section">
          <h3 className="section-subtitle">Behavioral Indicators</h3>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon">{feature.icon}</div>
                <div className="feature-content">
                  <h4>{feature.title}</h4>
                  <p>{feature.desc}</p>
                  <span className="feature-tag">{feature.tag}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom Section: Data Sample */}
      <section className="preview-section">
        <div className="preview-header">
          <h3 className="gradient-text">Live Record Preview</h3>
          <p>Representative sample of the raw feature vectors processed by the AI.</p>
        </div>

        <div className="table-wrapper">
          <table className="dataset-table">
            <thead>
              <tr>
                <th>Profile Pic</th>
                <th>Digit Ratio</th>
                <th>Posts</th>
                <th>Followers</th>
                <th>Following</th>
                <th>Classification</th>
              </tr>
            </thead>
            <tbody>
              {sampleData.map((row, index) => (
                <tr key={index}>
                  <td>
                    <span className={row.profilePic ? "status-yes" : "status-no"}>
                      {row.profilePic ? "✅ Present" : "❌ Missing"}
                    </span>
                  </td>
                  <td>{(row.usernameRatio * 100).toFixed(0)}%</td>
                  <td>{row.posts}</td>
                  <td>{row.followers.toLocaleString()}</td>
                  <td>{row.follows.toLocaleString()}</td>
                  <td>
                    <span className={`status-badge ${row.fake ? "fraud" : "genuine"}`}>
                      {row.fake ? "Likely Fraud" : "Confirmed Genuine"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default DatasetPreview;
