import { useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";

/**
 * Plays a fast exit animation on the wrap element then navigates.
 * The destination page gets the pageFadeUp enter via .with-sidebar.
 *
 * Usage:
 *   const { wrapRef, navigateWithTransition } = usePageTransition();
 *   <div ref={wrapRef}>...</div>
 *   <button onClick={() => navigateWithTransition("/dashboard")} />
 */
export function usePageTransition() {
  const navigate = useNavigate();
  const wrapRef  = useRef(null);

  const navigateWithTransition = useCallback(
    (to, options) => {
      const el = wrapRef.current;
      if (!el) { navigate(to, options); return; }

      // Apply exit animation
      el.style.animation = "pageSlideOut 0.22s cubic-bezier(0.4,0,1,1) both";
      el.style.pointerEvents = "none";

      const go = () => navigate(to, options);

      const onEnd = () => {
        el.removeEventListener("animationend", onEnd);
        go();
      };
      el.addEventListener("animationend", onEnd);

      // Fallback — never wait more than 260ms
      setTimeout(() => {
        el.removeEventListener("animationend", onEnd);
        go();
      }, 260);
    },
    [navigate]
  );

  return { wrapRef, navigateWithTransition };
}
