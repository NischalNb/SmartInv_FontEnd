import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../css/global.css";
import logo from "../assets/Login_assets/sprite-1-1.png";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log({ email, password });
    navigate("/dashboard");
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    console.log({ forgotEmail });
    setShowForgot(false);
    setForgotEmail("");
  };

  return (
    <div className="login-container">

      <div className="left-panel">
        <div className="content">
          <div className="brand">
            <img src={logo} alt="SmartInven Logo" className="brand-logo" />
            <div>
              <h1>SmartInven</h1>
              <br />
              <span> Inventory Management</span>
            </div>
          </div>
          <h2>Manage Your<br /><span>Inventory</span> Smarter</h2>
          <p>Track inventory, manage stock and grow your hardware business efficiently using one smart platform.</p>
          <div className="hero-assets">
            <img src={logo} alt="Inventory" className="floating-logo" />
          </div>
          <div className="feature-box">
            <div className="feature-item">📦<span>Real-time Tracking</span></div>
            <div className="feature-item">🛡<span>Secure & Reliable</span></div>
            <div className="feature-item">📊<span>Smart Analytics</span></div>
          </div>
        </div>
      </div>

      <div className="right-panel">
        <form className="login-card" onSubmit={handleSubmit}>
          <div className="login-icon">🔒</div>
          <h2 className="welcome">Welcome Back!</h2>
          <p className="subtitle">Sign in to continue to SmartInven</p>

          <div className="input-group">
            <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="input-group">
            <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>

          <div className="options">
            <label className="remember-me">
              <input type="checkbox" className="remember-checkbox" />
              <span className="checkmark"></span>
              Remember Me
            </label>
            <a href="#" onClick={(e) => { e.preventDefault(); setShowForgot(true); }}>
              Forgot Password?
            </a>
          </div>

          <button type="submit">Login</button>

          <div className="signup-link">
            Don't have an account?
            <Link to="/signup"> Sign Up</Link>
          </div>
        </form>
      </div>

      {showForgot && (
        <div className="terms-overlay" onClick={() => setShowForgot(false)}>
          <div className="forgot-modal" onClick={(e) => e.stopPropagation()}>
            <div className="terms-modal-header">
              <h2>Reset Password</h2>
              <button className="terms-close" onClick={() => setShowForgot(false)}>✕</button>
            </div>
            <form className="forgot-modal-body" onSubmit={handleForgotSubmit}>
              <div className="forgot-icon">🔑</div>
              <p className="forgot-desc">Enter the email address linked to your account and we'll send you a password reset link.</p>
              <div className="input-group">
                <input type="email" placeholder="Enter your email address" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} required autoFocus />
              </div>
              <div className="forgot-actions">
                <button type="submit" className="forgot-continue-btn">Continue</button>
                <button type="button" className="forgot-cancel-btn" onClick={() => { setShowForgot(false); setForgotEmail(""); }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default Login;
