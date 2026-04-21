import React, { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "./Navbar.css";

const Navbar = ({ isLoggedIn, onLogout }) => {
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light");
  const navigate = useNavigate();

  useEffect(() => {
    document.body.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((curr) => (curr === "light" ? "dark" : "light"));
  };

  const handleLogoutClick = () => {
    onLogout();
    navigate("/");
  };

  // Helper for active link class
  const linkClass = ({ isActive }) => isActive ? "active-link" : "";

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <NavLink to={isLoggedIn ? "/dashboard" : "/"} className="navbar-logo">
          {/* Gradient icon pill */}
          <div className="logo-icon-wrap">🛡️</div>
          <div className="logo-text-container">
            <span className="logo-title">Social Media Fraud Detection</span>
            <span className="logo-tagline">AI-Powered Security & Trust</span>
          </div>
        </NavLink>
      </div>

      <div className="navbar-right">
        <div className="navbar-links">
          <NavLink to={isLoggedIn ? "/dashboard" : "/"} className={linkClass} end>
            Home
          </NavLink>

          {!isLoggedIn ? (
            <>
              <NavLink to="/login" className={({ isActive }) => isActive ? "nav-btn-login active-link" : "nav-btn-login"}>
                Login
              </NavLink>
              <NavLink to="/register" className={({ isActive }) => isActive ? "nav-btn-register active-link" : "nav-btn-register"}>
                Get Started
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/prediction" className={linkClass}>Prediction</NavLink>
              <NavLink to="/dataset" className={linkClass}>Dataset</NavLink>
              <NavLink to="/analytics" className={linkClass}>Analytics</NavLink>
              <button className="logout-btn" onClick={handleLogoutClick}>
                Logout
              </button>
            </>
          )}
        </div>

        {/* Theme Toggle */}
        <button className="theme-toggle" onClick={toggleTheme} title="Toggle Theme">
          {theme === "light" ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="5"></circle>
              <line x1="12" y1="1" x2="12" y2="3"></line>
              <line x1="12" y1="21" x2="12" y2="23"></line>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
              <line x1="1" y1="12" x2="3" y2="12"></line>
              <line x1="21" y1="12" x2="23" y2="12"></line>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
            </svg>
          )}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
