import { useState } from "react";
import { Link } from "react-router-dom";
import "../css/global.css";
import logo from "../assets/Login_assets/sprite-1-1.png";

function Register() {
  const [formData, setFormData] = useState({
    plan: "trial", fullName: "", email: "", phone: "",
    businessType: "", password: "", confirmPassword: "", agree: false,
  });
  const [showTerms, setShowTerms] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === "checkbox" ? checked : value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log(formData);
  };

  return (
    <div className="login-container">
      <div className="left-panel">
        <div className="content">
          <div className="brand">
            <img src={logo} alt="SmartInven Logo" className="brand-logo" />
            <div><h1>SmartInven</h1><br /><span> Inventory Management</span></div>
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
          <h2 className="signup-title">Sign up Account</h2>
          <h4 className="plan-heading">Choose Your Plan</h4>

          <div className="plan-options">
            <div className={`plan-card ${formData.plan === "trial" ? "active" : ""}`} onClick={() => setFormData({ ...formData, plan: "trial" })}>
              <span>☕ Free Trial</span><h3>7 days</h3><p>No payment needed</p>
            </div>
            <div className={`plan-card ${formData.plan === "yearly" ? "active" : ""}`} onClick={() => setFormData({ ...formData, plan: "yearly" })}>
              <span>🏅 Yearly</span><h3>Rs.1999</h3><p>Full access • 1 year</p>
            </div>
          </div>

          <div className="input-group"><input type="text" name="fullName" placeholder="Enter your full name" value={formData.fullName} onChange={handleChange} /></div>
          <div className="input-group"><input type="email" name="email" placeholder="Enter your email" value={formData.email} onChange={handleChange} /></div>
          <div className="input-group"><input type="tel" name="phone" placeholder="Enter your phone number" value={formData.phone} onChange={handleChange} /></div>
          <div className="input-group">
            <select name="businessType" value={formData.businessType} onChange={handleChange}>
              <option value="">Select Business Type</option>
              <option value="hardware">Hardware Store</option>
              <option value="clothing">Clothing Store</option>
              <option value="grocery">Grocery Store</option>
            </select>
          </div>
          <div className="input-group"><input type="password" name="password" placeholder="Enter your password" value={formData.password} onChange={handleChange} /></div>
          <div className="input-group"><input type="password" name="confirmPassword" placeholder="Confirm password" value={formData.confirmPassword} onChange={handleChange} /></div>

          <div className="terms">
            <label className="terms-check-label">
              <input type="checkbox" name="agree" checked={formData.agree} onChange={handleChange} />
              {" "}I agree to the Terms &amp; Privacy
            </label>
            <button type="button" className="terms-link" onClick={() => setShowTerms(true)}>
              View Terms &amp; Privacy Policy
            </button>
          </div>

          <button type="submit" className="signup-btn">Create Account</button>

          <div className="signup-link">
            Already have an account?
            <Link to="/login"> Login</Link>
          </div>
        </form>
      </div>

      {showTerms && (
        <div className="terms-overlay" onClick={() => setShowTerms(false)}>
          <div className="terms-modal" onClick={(e) => e.stopPropagation()}>
            <div className="terms-modal-header">
              <h2>Terms &amp; Privacy Policy</h2>
              <button className="terms-close" onClick={() => setShowTerms(false)}>✕</button>
            </div>
            <div className="terms-modal-body">
              {[
                ["1. Acceptance of Terms", "By registering and using SmartInven, you agree to be bound by these Terms and Conditions. If you do not agree, please do not use the application."],
                ["2. Use of the Application", "SmartInven is an inventory management tool designed for business use. You agree to use it only for lawful purposes and in accordance with these terms."],
                ["3. Account Registration", "You must provide accurate and complete information when creating an account. You are responsible for all activities that occur under your account."],
                ["4. Subscription & Payment", "SmartInven offers a 7-day free trial. After the trial period, a subscription is required. Payments are processed manually via QR code. Subscriptions are non-refundable once activated."],
                ["5. Data & Privacy", "We collect and store data necessary to provide the service. We do not sell your personal data to third parties."],
                ["6. Data Security", "We implement industry-standard security measures. However, no method of transmission over the internet is 100% secure."],
                ["7. Intellectual Property", "All content and functionality of SmartInven are owned by Elevate and protected by intellectual property laws."],
                ["8. Termination", "We reserve the right to suspend or terminate your account at any time if you violate these terms."],
                ["9. Changes to Terms", "We may update these Terms from time to time. Continued use constitutes acceptance of the new terms."],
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
              <button className="terms-accept-btn" onClick={() => { setFormData({ ...formData, agree: true }); setShowTerms(false); }}>I Accept</button>
              <button className="terms-decline-btn" onClick={() => setShowTerms(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Register;
