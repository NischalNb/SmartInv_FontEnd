import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../css/global.css";
import logo from "../assets/Login_assets/logo.png";
import { useAuth } from "../context/AuthContext";
import { setSession } from "../services/api";
import {
  registerAccount,
  resendRegistrationOtp,
  verifyRegistrationOtp,
} from "../services/authService";

function Register() {
  const [formData, setFormData] = useState({
    plan: "trial", fullName: "", email: "", phone: "",
    businessType: "", password: "", confirmPassword: "", agree: false,
  });
  const [showTerms, setShowTerms] = useState(false);

  // ─ Registration flow state ─
  const [step, setStep]         = useState("form"); // "form" -> "otp"
  const [otp, setOtp]           = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [resendMsg, setResendMsg] = useState("");

  const navigate = useNavigate();
  const { login: setAuthUser } = useAuth();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === "checkbox" ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.fullName || !formData.phone || !formData.email ||
        !formData.businessType || !formData.password || !formData.confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Password and confirm password do not match.");
      return;
    }
    if (!formData.agree) {
      setError("Please accept the Terms & Privacy Policy to continue.");
      return;
    }

    setLoading(true);
    try {
      await registerAccount({
        full_name: formData.fullName,
        phone: formData.phone,
        email: formData.email,
        password: formData.password,
        confirm_password: formData.confirmPassword,
        package_key: formData.businessType,
      });
      setStep("otp");
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await verifyRegistrationOtp({ email: formData.email, otp });
      setSession({ token: data.token, owner: data.owner });
      setAuthUser(data.owner);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Invalid OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError("");
    setResendMsg("");
    try {
      await resendRegistrationOtp(formData.email);
      setResendMsg("A new OTP has been sent to your email.");
    } catch (err) {
      setError(err.message || "Could not resend OTP.");
    }
  };

  return (
    <div className="login-container">

      {/* ─── LEFT PANEL (same as login) ─────────────── */}
      <div className="left-panel">
        <div className="lp-brand">
          <div className="lp-brand-icon">
            <img src={logo} alt="SmartInven" />
          </div>
          <div>
            <h1 className="lp-brand-name">SmartInven</h1>
            <span className="lp-brand-sub">Inventory Management</span>
          </div>
        </div>

        <div className="lp-tag-pill">Smart Inventory · Better Business</div>

        <h2 className="lp-headline">
          Manage Your<br />
          <span className="lp-headline-accent">Inventory</span><br />
          Smarter
        </h2>

        <p className="lp-desc">
          Track inventory, manage stock and grow your hardware business
          efficiently using one smart platform.
        </p>

        <div className="lp-hero-wrap">
          <img src={logo} alt="Inventory hero" className="lp-hero-img" />
          <div className="lp-cube lp-cube-1" />
          <div className="lp-cube lp-cube-2" />
          <div className="lp-cube lp-cube-3" />
          <div className="lp-wave" />
        </div>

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
        {step === "otp" ? (
          <form className="reg-card" onSubmit={handleVerifyOtp} noValidate>
            <div className="reg-header">
              <div className="reg-avatar">📩</div>
              <h2 className="reg-title">Verify Your Email</h2>
              <p className="reg-subtitle">
                We sent a 6-digit OTP to <strong>{formData.email}</strong>
              </p>
            </div>

            <div className="lc-field lc-field--otp" style={{ marginTop: "20px" }}>
              <input
                className="lc-input"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="Enter OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
                autoFocus
              />
            </div>

            {resendMsg && (
              <p style={{ color: "#16a34a", fontSize: "13px", margin: "12px 0 0" }}>{resendMsg}</p>
            )}
            {error && (
              <p style={{ color: "#e11d48", fontSize: "13px", margin: "12px 0 0" }}>{error}</p>
            )}

            <button type="submit" className="lc-submit" style={{ marginTop: "20px" }} disabled={loading}>
              {loading ? "Verifying..." : "Verify & Create Account"}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </button>

            <p className="lc-signup">
              Didn't get the code?{" "}
              <button type="button" className="lc-forgot-btn" onClick={handleResendOtp}>
                Resend OTP
              </button>
            </p>
            <p className="lc-signup">
              <button type="button" className="lc-forgot-btn" onClick={() => setStep("form")}>
                ← Back to form
              </button>
            </p>
          </form>
        ) : (
        <form className="reg-card" onSubmit={handleSubmit} noValidate>

          {/* header */}
          <div className="reg-header">
            <div className="reg-avatar">🚀</div>
            <h2 className="reg-title">Create Account</h2>
            <p className="reg-subtitle">Join SmartInven and manage smarter</p>
          </div>

          {/* plan selector */}
          <p className="reg-section-label">Choose your plan</p>
          <div className="reg-plans">
            <div
              className={`reg-plan${formData.plan === "trial" ? " reg-plan--active" : ""}`}
              onClick={() => setFormData({ ...formData, plan: "trial" })}
            >
              <span className="reg-plan-icon">☕</span>
              <strong>Free Trial</strong>
              <span className="reg-plan-price">7 days</span>
              <span className="reg-plan-note">No payment needed</span>
            </div>
            <div
              className={`reg-plan${formData.plan === "yearly" ? " reg-plan--active" : ""}`}
              onClick={() => setFormData({ ...formData, plan: "yearly" })}
            >
              <span className="reg-plan-icon">🏅</span>
              <strong>Yearly</strong>
              <span className="reg-plan-price">Rs. 1,999</span>
              <span className="reg-plan-note">Full access · 1 year</span>
            </div>
          </div>

          {/* two-column row: name + phone */}
          <div className="reg-row">
            <div className="lc-field">
              <span className="lc-field-icon">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round">
                  <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
                </svg>
              </span>
              <input className="lc-input" type="text" name="fullName"
                placeholder="Full name" value={formData.fullName} onChange={handleChange} />
            </div>
            <div className="lc-field">
              <span className="lc-field-icon">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round">
                  <path d="M22 16.92v3a2 2 0 01-2.18 2A19.79 19.79 0 013.09 4.18 2 2 0 015.07 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L9.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
                </svg>
              </span>
              <input className="lc-input" type="tel" name="phone"
                placeholder="Phone number" value={formData.phone} onChange={handleChange} />
            </div>
          </div>

          {/* email */}
          <div className="lc-field">
            <span className="lc-field-icon">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                <polyline points="22,6 12,13 2,6"/>
              </svg>
            </span>
            <input className="lc-input" type="email" name="email"
              placeholder="Email address" value={formData.email} onChange={handleChange} />
          </div>

          {/* business type */}
          <div className="lc-field">
            <span className="lc-field-icon">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
                <polyline points="9 22 9 12 15 12 15 22"/>
              </svg>
            </span>
            <select className="lc-input lc-select" name="businessType"
              value={formData.businessType} onChange={handleChange}>
              <option value="">Business type</option>
              <option value="hardware">Hardware Store</option>
              <option value="clothing">Clothing Store</option>
              <option value="grocery">Grocery Store</option>
            </select>
          </div>

          {/* passwords row */}
          <div className="reg-row">
            <div className="lc-field">
              <span className="lc-field-icon">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round">
                  <rect x="3" y="11" width="18" height="11" rx="2"/>
                  <path d="M7 11V7a5 5 0 0110 0v4"/>
                </svg>
              </span>
              <input className="lc-input" type="password" name="password"
                placeholder="Password" value={formData.password} onChange={handleChange} />
            </div>
            <div className="lc-field">
              <span className="lc-field-icon">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round">
                  <rect x="3" y="11" width="18" height="11" rx="2"/>
                  <path d="M7 11V7a5 5 0 0110 0v4"/>
                </svg>
              </span>
              <input className="lc-input" type="password" name="confirmPassword"
                placeholder="Confirm password" value={formData.confirmPassword} onChange={handleChange} />
            </div>
          </div>

          {/* terms */}
          <div className="reg-terms-row">
            <label className="reg-agree-label">
              <input type="checkbox" name="agree" className="lc-checkbox-input"
                checked={formData.agree} onChange={handleChange} id="reg-agree" />
              <span className="lc-checkmark" />
              <span>I agree to the</span>
            </label>
            <button type="button" className="reg-terms-btn" onClick={() => setShowTerms(true)}>
              Terms &amp; Privacy Policy
            </button>
          </div>

          {/* error message */}
          {error && (
            <p style={{ color: "#e11d48", fontSize: "13px", margin: "8px 0 0" }}>{error}</p>
          )}

          {/* submit */}
          <button type="submit" className="lc-submit" style={{ marginTop: "4px" }} disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </button>

          {/* login link */}
          <p className="lc-signup">
            Already have an account?
            <Link to="/login"> Login</Link>
          </p>

        </form>
        )}
      </div>

      {/* ─── TERMS MODAL ─────────────────────────────── */}
      {showTerms && (
        <div className="terms-overlay" onClick={() => setShowTerms(false)}>
          <div className="terms-modal" onClick={(e) => e.stopPropagation()}>
            <div className="terms-modal-header">
              <h2>Terms &amp; Privacy Policy</h2>
              <button className="terms-close" onClick={() => setShowTerms(false)}>✕</button>
            </div>
            <div className="terms-modal-body">
              {[
                ["1. Acceptance of Terms","By registering and using SmartInven, you agree to be bound by these Terms and Conditions. If you do not agree, please do not use the application."],
                ["2. Use of the Application","SmartInven is an inventory management tool designed for business use. You agree to use it only for lawful purposes and in accordance with these terms."],
                ["3. Account Registration","You must provide accurate and complete information when creating an account. You are responsible for all activities that occur under your account."],
                ["4. Subscription & Payment","SmartInven offers a 7-day free trial. After the trial period, a subscription is required. Payments are processed manually via QR code. Subscriptions are non-refundable once activated."],
                ["5. Data & Privacy","We collect and store data necessary to provide the service. We do not sell your personal data to third parties."],
                ["6. Data Security","We implement industry-standard security measures. However, no method of transmission over the internet is 100% secure."],
                ["7. Intellectual Property","All content and functionality of SmartInven are owned by Elevate and protected by intellectual property laws."],
                ["8. Termination","We reserve the right to suspend or terminate your account at any time if you violate these terms."],
                ["9. Changes to Terms","We may update these Terms from time to time. Continued use constitutes acceptance of the new terms."],
              ].map(([title, text]) => (
                <div className="terms-section" key={title}>
                  <h3>{title}</h3><p>{text}</p>
                </div>
              ))}
              <div className="terms-section">
                <h3>10. Contact</h3>
                <p>For questions, contact us at <a href="mailto:elevatetch@gmail.com">elevatetch@gmail.com</a>.</p>
              </div>
            </div>
            <div className="terms-modal-footer">
              <button className="terms-accept-btn"
                onClick={() => { setFormData({ ...formData, agree: true }); setShowTerms(false); }}>
                I Accept
              </button>
              <button className="terms-decline-btn" onClick={() => setShowTerms(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Register;
