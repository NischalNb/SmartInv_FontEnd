import { useEffect } from "react";
import { FaSignOutAlt, FaTimes } from "react-icons/fa";

function LogoutConfirmModal({ open, onCancel, onConfirm }) {
  useEffect(() => {
    if (!open) return;
    // prevent background scroll while modal is open
    document.body.style.overflow = "hidden";
    const handle = (e) => { if (e.key === "Escape") onCancel(); };
    window.addEventListener("keydown", handle);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handle);
    };
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="lc-overlay" role="dialog" aria-modal="true" aria-labelledby="lc-title">
      <div className="lc-dialog" onClick={(e) => e.stopPropagation()}>

        {/* icon with glow ring + sparkles */}
        <div className="lc-icon-area">
          <span className="lc-sparkle lc-sparkle--tl">+</span>
          <span className="lc-sparkle lc-sparkle--tr">+</span>
          <span className="lc-sparkle lc-sparkle--bl">+</span>
          <div className="lc-icon-ring">
            <div className="lc-icon-wrap">
              <FaSignOutAlt />
            </div>
          </div>
        </div>

        {/* title + subtitle */}
        <h2 className="lc-title" id="lc-title">Sign out</h2>
        <p className="lc-sub">You will be returned to the login screen.</p>

        {/* body */}
        <p className="lc-body">
          Are you sure you want to sign out of{" "}
          <strong>SmartInven</strong>? Any unsaved changes will be lost.
        </p>

        {/* actions */}
        <div className="lc-actions">
          <button className="lc-btn-cancel" onClick={onCancel}>
            <FaTimes /> Cancel
          </button>
          <button className="lc-btn-confirm" onClick={onConfirm}>
            <FaSignOutAlt /> Yes, sign out
          </button>
        </div>

      </div>
    </div>
  );
}

export default LogoutConfirmModal;
