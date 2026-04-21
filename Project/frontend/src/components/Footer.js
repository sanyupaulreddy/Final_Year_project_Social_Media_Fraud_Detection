import React from "react";
import { Link, useLocation } from "react-router-dom";
import "./Footer.css";

const Footer = () => {
    const location = useLocation();
    // Don't show footer on the locked landing page (/ pre-login)
    // The landing page is overflow:hidden viewport-locked, footer would be invisible
    if (location.pathname === "/") return null;

    const year = new Date().getFullYear();

    return (
        <footer className="site-footer">
            <div className="footer-inner">
                {/* Left — Branding */}
                <div className="footer-brand">
                    <div className="footer-logo">
                        <span className="footer-logo-icon">🛡️</span>
                        <span className="footer-logo-name">Social Media Fraud Detection</span>
                    </div>
                    <p className="footer-tagline">
                        AI-powered Instagram account analysis. Built for accuracy, speed, and transparency.
                    </p>
                </div>

                {/* Center — Links */}
                <div className="footer-links">
                    <div className="footer-link-group">
                        <p className="footer-link-heading">Platform</p>
                        <Link to="/prediction">Run a Scan</Link>
                        <Link to="/analytics">Analytics</Link>
                        <Link to="/dataset">Dataset</Link>
                    </div>
                    <div className="footer-link-group">
                        <p className="footer-link-heading">Account</p>
                        <Link to="/login">Sign In</Link>
                        <Link to="/register">Register</Link>
                    </div>
                </div>

                {/* Right — Tech badges */}
                <div className="footer-tech">
                    <p className="footer-link-heading">Built With</p>
                    <div className="footer-badges">
                        <span className="footer-badge">⚛️ React</span>
                        <span className="footer-badge">🐍 Flask</span>
                        <span className="footer-badge">🤖 scikit-learn</span>
                        <span className="footer-badge">🍃 MongoDB</span>
                    </div>
                </div>
            </div>

            {/* Bottom bar */}
            <div className="footer-bottom">
                <p className="footer-copy">
                    © {year} Social Media Fraud Detection &nbsp;·&nbsp; Final Year Project &nbsp;·&nbsp; All rights reserved
                </p>
                <p className="footer-disclaimer">
                    For academic and research purposes only. Predictions are probabilistic and not legally binding.
                </p>
            </div>
        </footer>
    );
};

export default Footer;
