import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../css/global.css";
import logo from "../assets/Login_assets/logo.png";
import { useAuth } from "../context/AuthContext";
import { login as loginRequest } from "../services/authService";
import { setSession } from "../services/api";
import {
  forgotPasswordSendOtp,
  forgotPasswordVerifyOtp,
  forgotPasswordReset,
} from "../services/authService";

function Login() {
  const [email,       setEmail]       = useState("");
  const [password,    setPassword]    = useState("");
  const [showPwd,     setShowPwd]     = useState(false);
  const [remember,    setRemember]    = useState(false);
  const [error,       setError]       = useState("");
  const [loading,     setLoading]     = useState(false);

  // ─ Forgot-password modal state ─
  const [showForgot,   setShowForgot]   = useState(false);
  const [forgotStep,   setForgotStep]   = useState("email"); // email -> otp -> reset
  const [forgotEmail,  setForgotEmail]  = useState("");
  const [forgotOtp,    setForgotOtp]    = useState("");
  const [resetToken,   setResetToken]   = useState("");
  const [newPassword,  setNewPassword]  = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [forgotError,  setForgotError]  = useState("");
  const [forgotBusy,   setForgotBusy]   = useState(false);
  const [forgotMsg,    setForgotMsg]    = useState("");

  const navigate = useNavigate();
  const { login: setAuthUser } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await loginRequest({ email, password });
      setSession({ token: data.token, owner: data.owner });
      setAuthUser(data.owner);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const resetForgotState = () => {
    setShowForgot(false);
    setForgotStep("email");
    setForgotEmail("");
    setForgotOtp("");
    setResetToken("");
    setNewPassword("");
    setConfirmNewPassword("");
    setForgotError("");
    setForgotMsg("");
  };

  const handleForgotSendOtp = async (e) => {
    e.preventDefault();
    setForgotError("");
    setForgotBusy(true);
    try {
      await forgotPasswordSendOtp(forgotEmail);
      setForgotMsg("OTP sent to your email.");
      setForgotStep("otp");
    } catch (err) {
      setForgotError(err.message || "Could not send OTP.");
    } finally {
      setForgotBusy(false);
    }
  };

  const handleForgotVerifyOtp = async (e) => {
    e.preventDefault();
    setForgotError("");
    setForgotBusy(true);
    try {
      const data = await forgotPasswordVerifyOtp({ email: forgotEmail, otp: forgotOtp });
      setResetToken(data.reset_token);
      setForgotMsg("");
      setForgotStep("reset");
    } catch (err) {
      setForgotError(err.message || "Invalid OTP.");
    } finally {
      setForgotBusy(false);
    }
  };

  const handleForgotReset = async (e) => {
    e.preventDefault();
    setForgotError("");
    if (newPassword !== confirmNewPassword) {
      setForgotError("Passwords do not match.");
      return;
    }
    setForgotBusy(true);
    try {
      await forgotPasswordReset({
        reset_token: resetToken,
        new_password: newPassword,
        confirm_password: confirmNewPassword,
      });
      resetForgotState();
    } catch (err) {
      setForgotError(err.message || "Could not reset password.");
    } finally {
      setForgotBusy(false);
    }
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

          {/* error message */}
          {error && (
            <p style={{ color: "#e11d48", fontSize: "13px", margin: "0 0 12px" }}>
              {error}
            </p>
          )}

          {/* submit */}
          <button type="submit" className="lc-submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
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
        <div className="lc-overlay" onClick={resetForgotState}>
          <div className="lc-modal" onClick={(e) => e.stopPropagation()}>
            <div className="lc-modal-header">
              <h2>Reset Password</h2>
              <button className="lc-modal-close" onClick={resetForgotState}>✕</button>
            </div>

            {/* Step 1: send OTP to email */}
            {forgotStep === "email" && (
              <form className="lc-modal-body" onSubmit={handleForgotSendOtp}>
                <div className="forgot-icon">🔑</div>
                <p className="forgot-desc">
                  Enter the email address linked to your account and we'll send you an OTP to reset your password.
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
                {forgotError && (
                  <p style={{ color: "#e11d48", fontSize: "13px", margin: "0 0 12px" }}>{forgotError}</p>
                )}
                <div className="forgot-actions">
                  <button type="submit" className="forgot-continue-btn" disabled={forgotBusy}>
                    {forgotBusy ? "Sending..." : "Continue"}
                  </button>
                  <button type="button" className="forgot-cancel-btn" onClick={resetForgotState}>
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* Step 2: verify OTP */}
            {forgotStep === "otp" && (
              <form className="lc-modal-body" onSubmit={handleForgotVerifyOtp}>
                <div className="forgot-icon">📩</div>
                <p className="forgot-desc">
                  {forgotMsg || `Enter the 6-digit OTP sent to ${forgotEmail}.`}
                </p>
                <div className="lc-field" style={{ marginBottom: "20px" }}>
                  <input
                    className="lc-input"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="Enter OTP"
                    value={forgotOtp}
                    onChange={(e) => setForgotOtp(e.target.value)}
                    required
                    autoFocus
                  />
                </div>
                {forgotError && (
                  <p style={{ color: "#e11d48", fontSize: "13px", margin: "0 0 12px" }}>{forgotError}</p>
                )}
                <div className="forgot-actions">
                  <button type="submit" className="forgot-continue-btn" disabled={forgotBusy}>
                    {forgotBusy ? "Verifying..." : "Verify OTP"}
                  </button>
                  <button type="button" className="forgot-cancel-btn" onClick={resetForgotState}>
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* Step 3: set new password */}
            {forgotStep === "reset" && (
              <form className="lc-modal-body" onSubmit={handleForgotReset}>
                <div className="forgot-icon">🔒</div>
                <p className="forgot-desc">Choose a new password for your account.</p>
                <div className="lc-field" style={{ marginBottom: "14px" }}>
                  <input
                    className="lc-input"
                    type="password"
                    placeholder="New password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    autoFocus
                  />
                </div>
                <div className="lc-field" style={{ marginBottom: "20px" }}>
                  <input
                    className="lc-input"
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    required
                  />
                </div>
                {forgotError && (
                  <p style={{ color: "#e11d48", fontSize: "13px", margin: "0 0 12px" }}>{forgotError}</p>
                )}
                <div className="forgot-actions">
                  <button type="submit" className="forgot-continue-btn" disabled={forgotBusy}>
                    {forgotBusy ? "Saving..." : "Reset Password"}
                  </button>
                  <button type="button" className="forgot-cancel-btn" onClick={resetForgotState}>
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

export default Login;
