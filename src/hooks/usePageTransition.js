import { useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";

/**
 * Plays the .page-exit animation on the wrap element,
 * then navigates to the target path.
 *
 * Usage:
 *   const { wrapRef, navigateWithTransition } = usePageTransition();
 *   <div className="page-transition-wrap" ref={wrapRef}>...</div>
 *   <button onClick={() => navigateWithTransition("/dashboard")} />
 */
export function usePageTransition() {
  const navigate = useNavigate();
  const wrapRef  = useRef(null);

  const navigateWithTransition = useCallback(
    (to, options) => {
      const el = wrapRef.current;
      if (!el) {
        navigate(to, options);
        return;
      }

      /* Trigger exit animation */
      el.classList.add("page-exit");

      /* Wait for the animation to finish, then navigate.
         Exit duration is 0.28 s — add a small buffer. */
      const onEnd = () => {
        el.removeEventListener("animationend", onEnd);
        navigate(to, options);
      };

      el.addEventListener("animationend", onEnd);

      /* Safety fallback in case animationend never fires */
      setTimeout(() => {
        el.removeEventListener("animationend", onEnd);
        navigate(to, options);
      }, 350);
    },
    [navigate]
  );

  return { wrapRef, navigateWithTransition };
}
