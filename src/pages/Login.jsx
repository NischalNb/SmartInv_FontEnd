import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../css/global.css";
import logo from "../assets/Login_assets/logo.png";

function Login() {
  const [email,       setEmail]       = useState("");
  const [password,    setPassword]    = useState("");
  const [showPwd,     setShowPwd]     = useState(false);
  const [remember,    setRemember]    = useState(false);
  const [showForgot,  setShowForgot]  = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    navigate("/dashboard");
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    setShowForgot(false);
    setForgotEmail("");
  };

  return (
    <div className="login-container">

      {/* ─── LEFT PANEL ─────────────────────────────── */}
      <div className="left-panel">

        {/* brand */}
        <div className="lp-brand">
          <div className="lp-brand-icon">
            <img src={logo} alt="SmartInven" />
          </div>
          <div>
            <h1 className="lp-brand-name">SmartInven</h1>
            <span className="lp-brand-sub">Inventory Management</span>
          </div>
        </div>

        {/* tag pill */}
        <div className="lp-tag-pill">Smart Inventory · Better Business</div>

        {/* hero headline */}
        <h2 className="lp-headline">
          Manage Your<br />
          <span className="lp-headline-accent">Inventory</span><br />
          Smarter
        </h2>

        {/* sub text */}
        <p className="lp-desc">
          Track inventory, manage stock and grow your hardware business
          efficiently using one smart platform.
        </p>

        {/* floating 3-D hero image */}
        <div className="lp-hero-wrap">
          <img src={logo} alt="Inventory hero" className="lp-hero-img" />
          {/* decorative cubes */}
          <div className="lp-cube lp-cube-1" />
          <div className="lp-cube lp-cube-2" />
          <div className="lp-cube lp-cube-3" />
          {/* wave glow */}
          <div className="lp-wave" />
        </div>

        {/* feature pills at bottom */}
        <div className="lp-features">
          <div className="lp-feat">
            <span className="lp-feat-icon">📦</span>
            <strong>Track Inventory</strong>
            <span>Real-time stock tracking and updates</span>
          </div>
          <div className="lp-feat">
            <span className="lp-feat-icon">📊</span>
            <strong>Manage Stock</strong>
            <span>Organize and manage your stock easily</span>
          </div>
          <div className="lp-feat">
            <span className="lp-feat-icon">📈</span>
            <strong>Grow Business</strong>
            <span>Insights and reports to grow your business</span>
          </div>
        </div>

      </div>

      {/* ─── RIGHT PANEL ────────────────────────────── */}
      <div className="right-panel">
        <form className="login-card" onSubmit={handleSubmit} noValidate>

          {/* shield icon */}
          <div className="lc-shield">
            <svg viewBox="0 0 48 56" fill="none" xmlns="http://www.w3.org/2000/svg" width="38" height="44">
              <path d="M24 2L4 10v16c0 12.15 8.55 23.52 20 26 11.45-2.48 20-13.85 20-26V10L24 2z"
                fill="url(#shieldGrad)" />
              <path d="M24 2L4 10v16c0 12.15 8.55 23.52 20 26 11.45-2.48 20-13.85 20-26V10L24 2z"
                fill="none" stroke="rgba(255,255,255,.3)" strokeWidth="1.5" />
              {/* lock body */}
              <rect x="16" y="26" width="16" height="12" rx="3" fill="white" />
              {/* lock shackle */}
              <path d="M18 26v-4a6 6 0 0112 0v4" stroke="white" strokeWidth="2.5"
                strokeLinecap="round" fill="none" />
              {/* keyhole */}
              <circle cx="24" cy="32" r="2" fill="#7c5a3a" />
              <rect x="23" y="32" width="2" height="3" rx="1" fill="#7c5a3a" />
              <defs>
                <linearGradient id="shieldGrad" x1="4" y1="2" x2="44" y2="54" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#8b6846" />
                  <stop offset="1" stopColor="#5a3d2a" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          <h2 className="lc-title">Welcome Back!</h2>
          <p className="lc-subtitle">Sign in to continue to SmartInven</p>

          {/* email */}
          <div className="lc-field">
            <span className="lc-field-icon">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round">
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
            </span>
            <input
              className="lc-input"
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          {/* password */}
          <div className="lc-field">
            <span className="lc-field-icon">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round">
                <rect x="3" y="11" width="18" height="11" rx="2"/>
                <path d="M7 11V7a5 5 0 0110 0v4"/>
              </svg>
            </span>
            <input
              className="lc-input"
              type={showPwd ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
            <button
              type="button"
              className="lc-pwd-toggle"
              onClick={() => setShowPwd((v) => !v)}
              aria-label={showPwd ? "Hide password" : "Show password"}
            >
              {showPwd ? (
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/>
                  <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/>
                  <line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
              ) : (
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
              )}
            </button>
          </div>

          {/* remember + forgot */}
          <div className="lc-options">
            <label className="lc-remember">
              <input
                type="checkbox"
                className="lc-checkbox-input"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              <span className="lc-checkmark" />
              Remember Me
            </label>
            <button
              type="button"
              className="lc-forgot-btn"
              onClick={() => setShowForgot(true)}
            >
              Forgot Password?
            </button>
          </div>

          {/* submit */}
          <button type="submit" className="lc-submit">
            Login
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </button>

          {/* divider */}
          <div className="lc-divider"><span>or continue with</span></div>

          {/* social — Google only */}
          <button type="button" className="lc-social-btn">
            <svg width="20" height="20" viewBox="0 0 48 48">
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
            </svg>
            Google
          </button>

          {/* sign up */}
          <p className="lc-signup">
            Don't have an account?{" "}
            <Link to="/signup">Sign Up</Link>
          </p>

        </form>
      </div>

      {/* ─── FORGOT PASSWORD MODAL ───────────────────── */}
      {showForgot && (
        <div className="lc-overlay" onClick={() => setShowForgot(false)}>
          <div className="lc-modal" onClick={(e) => e.stopPropagation()}>
            <div className="lc-modal-header">
              <h2>Reset Password</h2>
              <button className="lc-modal-close" onClick={() => setShowForgot(false)}>✕</button>
            </div>
            <form className="lc-modal-body" onSubmit={handleForgotSubmit}>
              <div className="forgot-icon">🔑</div>
              <p className="forgot-desc">
                Enter the email address linked to your account and we'll send you a password reset link.
              </p>
              <div className="lc-field" style={{ marginBottom: "20px" }}>
                <span className="lc-field-icon">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round">
                    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                </span>
                <input
                  className="lc-input"
                  type="email"
                  placeholder="Enter your email address"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  required
                  autoFocus
                />
              </div>
              <div className="forgot-actions">
                <button type="submit" className="forgot-continue-btn">Continue</button>
                <button type="button" className="forgot-cancel-btn"
                  onClick={() => { setShowForgot(false); setForgotEmail(""); }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default Login;
