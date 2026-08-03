import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaArrowLeft, FaUser, FaEnvelope, FaPhone,
  FaLock, FaEye, FaEyeSlash, FaCamera, FaCheck,
} from "react-icons/fa";
import "../css/EditProfile.css";
import "../css/Sidebar.css";
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";
import { fetchMe, updateProfile, changePassword as changePasswordApi } from "../services/authService";

/* ── helpers ── */
function initials(name) {
  return (name || "U").trim().split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}

function EditProfile() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();

  /* ── Profile fields ── */
  const [fullName, setFullName]     = useState(user?.full_name || "");
  const [email, setEmail]           = useState(user?.email || "");
  const [phone, setPhone]           = useState(user?.phone || "");
  const [loading, setLoading]       = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileErrors, setProfileErrors] = useState({});

  /* ── Password fields ── */
  const [showPwdForm, setShowPwdForm] = useState(false);
  const [currentPwd, setCurrentPwd]   = useState("");
  const [newPwd, setNewPwd]           = useState("");
  const [confirmPwd, setConfirmPwd]   = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew]         = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pwdSaving, setPwdSaving]     = useState(false);
  const [pwdSaved, setPwdSaved]       = useState(false);
  const [pwdErrors, setPwdErrors]     = useState({});

  /* ── Load fresh profile from the server on mount ── */
  useEffect(() => {
    fetchMe()
      .then((res) => {
        const owner = res?.data?.owner;
        if (owner) {
          setFullName(owner.full_name || "");
          setEmail(owner.email || "");
          setPhone(owner.phone || "");
        }
      })
      .catch(() => {
        /* fall back silently to whatever AuthContext already had */
      })
      .finally(() => setLoading(false));
  }, []);

  /* ── Profile validation & save ── */
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!fullName.trim())          errs.fullName = "Full name is required.";
    if (!email.trim())             errs.email    = "Email is required.";
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = "Enter a valid email.";
    if (!phone.trim())             errs.phone    = "Phone number is required.";
    else if (!/^\d{7,15}$/.test(phone.replace(/\s/g, "")))
      errs.phone = "Enter a valid phone number.";

    if (Object.keys(errs).length) { setProfileErrors(errs); return; }
    setProfileErrors({});
    setProfileSaving(true);

    try {
      const res = await updateProfile({
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
      });

      // Build the updated owner object — prefer whatever the server echoes back,
      // but always fall back to the values the user just typed so the name
      // is reflected in TopBar and the profile card immediately.
      const returnedOwner = res?.data?.owner ?? res?.data?.user ?? null;
      const mergedOwner = {
        ...(returnedOwner || {}),
        full_name: returnedOwner?.full_name ?? fullName.trim(),
        email:     returnedOwner?.email     ?? email.trim(),
        phone:     returnedOwner?.phone     ?? phone.trim(),
      };
      const returnedToken = res?.data?.token ?? null;
      updateUser(mergedOwner, returnedToken);

      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2000);
    } catch (err) {
      const field =
        err.error_code === "EMAIL_ALREADY_IN_USE" ? "email" :
        err.error_code === "PHONE_ALREADY_IN_USE" ? "phone" :
        err.error_code === "VALIDATION_EMAIL_INVALID" ? "email" :
        err.error_code === "VALIDATION_PHONE_INVALID" ? "phone" : "form";
      setProfileErrors({ [field]: err.message || "Failed to update profile." });
    } finally {
      setProfileSaving(false);
    }
  };

  /* ── Password validation & save ── */
  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!currentPwd) errs.currentPwd = "Enter your current password.";
    if (!newPwd)     errs.newPwd     = "Enter a new password.";
    else if (newPwd.length < 6) errs.newPwd = "Password must be at least 6 characters.";
    if (!confirmPwd) errs.confirmPwd = "Please confirm your new password.";
    else if (newPwd !== confirmPwd) errs.confirmPwd = "Passwords do not match.";

    if (Object.keys(errs).length) { setPwdErrors(errs); return; }
    setPwdErrors({});
    setPwdSaving(true);

    try {
      await changePasswordApi({
        old_password: currentPwd,
        new_password: newPwd,
        confirm_password: confirmPwd,
      });
      setPwdSaved(true);
      setTimeout(() => {
        setPwdSaved(false);
        setCurrentPwd(""); setNewPwd(""); setConfirmPwd("");
        setShowPwdForm(false);
      }, 2000);
    } catch (err) {
      const field = err.error_code === "OLD_PASSWORD_INCORRECT" ? "currentPwd" : "newPwd";
      setPwdErrors({ [field]: err.message || "Failed to update password." });
    } finally {
      setPwdSaving(false);
    }
  };

  return (
    <>
      <Sidebar />
      <div className="ep-page with-sidebar">

        {/* ── HEADER ── */}
        <div className="ep-header">
          <button
            className="ep-back-btn"
            onClick={() => navigate("/more")}
            aria-label="Go back"
          >
            <FaArrowLeft />
          </button>
          <h1 className="ep-title">Edit Profile</h1>
        </div>

        {/* ── AVATAR ── */}
        <div className="ep-avatar-row">
          <div className="ep-avatar">
            {initials(fullName)}
            <span className="ep-avatar-edit-badge"><FaCamera /></span>
          </div>
          <span className="ep-avatar-hint">Tap to change photo</span>
        </div>

        {/* ── PROFILE FORM ── */}
        <form onSubmit={handleSaveProfile} noValidate>

          <div className="ep-card">

            {profileErrors.form && <span className="ep-error">{profileErrors.form}</span>}

            {/* Full Name */}
            <div className="ep-field">
              <span className="ep-float-label">Full Name</span>
              <div className="ep-field-inner">
                <span className="ep-field-icon"><FaUser /></span>
                <input
                  className="ep-input"
                  type="text"
                  placeholder="Full Name"
                  value={fullName}
                  disabled={loading}
                  onChange={(e) => { setFullName(e.target.value); setProfileErrors((p) => ({ ...p, fullName: "" })); }}
                />
              </div>
            </div>
            {profileErrors.fullName && <span className="ep-error">{profileErrors.fullName}</span>}

            {/* Email */}
            <div className="ep-field">
              <span className="ep-float-label">Email Address</span>
              <div className="ep-field-inner">
                <span className="ep-field-icon"><FaEnvelope /></span>
                <input
                  className="ep-input"
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  disabled={loading}
                  onChange={(e) => { setEmail(e.target.value); setProfileErrors((p) => ({ ...p, email: "" })); }}
                />
              </div>
            </div>
            {profileErrors.email && <span className="ep-error">{profileErrors.email}</span>}

            {/* Phone */}
            <div className="ep-field">
              <span className="ep-float-label">Phone Number</span>
              <div className="ep-field-inner">
                <span className="ep-field-icon"><FaPhone /></span>
                <input
                  className="ep-input"
                  type="tel"
                  placeholder="Phone Number"
                  value={phone}
                  disabled={loading}
                  onChange={(e) => { setPhone(e.target.value); setProfileErrors((p) => ({ ...p, phone: "" })); }}
                />
              </div>
            </div>
            {profileErrors.phone && <span className="ep-error">{profileErrors.phone}</span>}

          </div>

          {/* Save Changes */}
          <button
            type="submit"
            className={`ep-save-btn${profileSaved ? " ep-save-btn--done" : ""}`}
            disabled={loading || profileSaving}
          >
            {profileSaved ? <><FaCheck /> Saved!</> : profileSaving ? "Saving…" : "Save Changes"}
          </button>

        </form>

        <div className="ep-spacer" />

        {/* ── TOGGLE PASSWORD FORM ── */}
        <button
          type="button"
          className="ep-toggle-pwd-btn"
          onClick={() => { setShowPwdForm((v) => !v); setPwdErrors({}); }}
        >
          {showPwdForm ? "Hide Password Form" : "Change Password"}
        </button>

        {/* ── PASSWORD FORM ── */}
        {showPwdForm && (
          <>
            <div className="ep-spacer" />

            <form onSubmit={handleUpdatePassword} noValidate>

              <div className="ep-card">

                {/* Current Password */}
                <div className="ep-field">
                  <span className="ep-float-label">Current Password</span>
                  <div className="ep-field-inner">
                    <span className="ep-field-icon"><FaLock /></span>
                    <input
                      className="ep-input"
                      type={showCurrent ? "text" : "password"}
                      placeholder="Current Password"
                      value={currentPwd}
                      onChange={(e) => { setCurrentPwd(e.target.value); setPwdErrors((p) => ({ ...p, currentPwd: "" })); }}
                    />
                    <button type="button" className="ep-eye-btn" onClick={() => setShowCurrent((v) => !v)} aria-label="Toggle visibility">
                      {showCurrent ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>
                {pwdErrors.currentPwd && <span className="ep-error">{pwdErrors.currentPwd}</span>}

                {/* New Password */}
                <div className="ep-field">
                  <span className="ep-float-label">New Password</span>
                  <div className="ep-field-inner">
                    <span className="ep-field-icon"><FaLock /></span>
                    <input
                      className="ep-input"
                      type={showNew ? "text" : "password"}
                      placeholder="New Password"
                      value={newPwd}
                      onChange={(e) => { setNewPwd(e.target.value); setPwdErrors((p) => ({ ...p, newPwd: "" })); }}
                    />
                    <button type="button" className="ep-eye-btn" onClick={() => setShowNew((v) => !v)} aria-label="Toggle visibility">
                      {showNew ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>
                {pwdErrors.newPwd && <span className="ep-error">{pwdErrors.newPwd}</span>}

                {/* Confirm Password */}
                <div className="ep-field">
                  <span className="ep-float-label">Confirm New Password</span>
                  <div className="ep-field-inner">
                    <span className="ep-field-icon"><FaLock /></span>
                    <input
                      className="ep-input"
                      type={showConfirm ? "text" : "password"}
                      placeholder="Confirm New Password"
                      value={confirmPwd}
                      onChange={(e) => { setConfirmPwd(e.target.value); setPwdErrors((p) => ({ ...p, confirmPwd: "" })); }}
                    />
                    <button type="button" className="ep-eye-btn" onClick={() => setShowConfirm((v) => !v)} aria-label="Toggle visibility">
                      {showConfirm ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>
                {pwdErrors.confirmPwd && <span className="ep-error">{pwdErrors.confirmPwd}</span>}

              </div>

              {/* Update Password */}
              <button
                type="submit"
                className={`ep-update-pwd-btn${pwdSaved ? " ep-update-pwd-btn--done" : ""}`}
                disabled={pwdSaving}
              >
                {pwdSaved ? <><FaCheck /> Updated!</> : pwdSaving ? "Updating…" : "Update Password"}
              </button>

            </form>
          </>
        )}

        <div className="ep-spacer" />

      </div>
    </>
  );
}

export default EditProfile;
