import { useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";

const NAV_ITEMS = [
  { id: "dashboard", path: "/dashboard" },
  { id: "inventory", path: "/inventory" },
  { id: "reports",   path: "/reports"   },
  { id: "more",      path: "/more"      },
];

function MainLayout({ children, active, onSnap, scrollRef }) {
  const navigate = useNavigate();
  const rafRef   = useRef(null);

  /* ── vertical parallax: fade + slight scale as sections scroll by ── */
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    let ticking = false;

    const update = () => {
      const sections = container.querySelectorAll(".snap-section");
      const ch       = container.clientHeight;
      const scrollY  = container.scrollTop;

      sections.forEach((section, i) => {
        const offset  = (scrollY - i * ch) / ch;   // -1 … 0 … +1
        const absOff  = Math.abs(offset);

        if (absOff >= 1) {
          section.style.opacity   = "0";
          section.style.transform = "none";
          section.style.filter    = "none";
          return;
        }

        const translateY = offset * 30;             // subtle vertical drift
        const scale      = 1 - absOff * 0.04;
        const opac       = 1 - absOff * 0.45;

        section.style.transform = `translateY(${translateY}px) scale(${scale})`;
        section.style.opacity   = Math.max(0.55, opac);
        section.style.filter    = absOff > 0.02
          ? `brightness(${1 - absOff * 0.12})`
          : "none";
      });

      ticking = false;
    };

    const onScroll = () => {
      container.querySelectorAll(".snap-section").forEach((s) => {
        s.style.transition = "none";
      });

      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }

      clearTimeout(rafRef.current);
      rafRef.current = setTimeout(() => {
        container.querySelectorAll(".snap-section").forEach((s) => {
          s.style.transition =
            "transform .35s cubic-bezier(.34,1.2,.64,1), opacity .25s ease, filter .25s ease";
        });
        requestAnimationFrame(update);
      }, 80);
    };

    update();
    container.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      container.removeEventListener("scroll", onScroll);
      clearTimeout(rafRef.current);
    };
  }, [scrollRef]);

  /* ── IntersectionObserver — fires onSnap when a section snaps in ── */
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            onSnap?.(entry.target.dataset.section);
          }
        });
      },
      { root: container, threshold: 0.5 }
    );

    container.querySelectorAll(".snap-section").forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [scrollRef, onSnap]);

  /* ── Smooth-scroll to a section by id ── */
  const scrollTo = useCallback(
    (id) => {
      const container = scrollRef.current;
      if (!container) return;
      const target = container.querySelector(`[data-section="${id}"]`);
      if (target) target.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
    },
    [scrollRef]
  );

  const handleNavSelect = (item) => {
    scrollTo(item.id);
    navigate(item.path, { replace: true });
  };

  return (
    <>
      {/* ── LEFT SIDEBAR ── */}
      <Sidebar active={active} onSelect={handleNavSelect} />

      {/* ── HORIZONTAL SCROLL-SNAP CONTAINER (offset by sidebar width) ── */}
      <div className="snap-container" ref={scrollRef}>
        {children}
      </div>
    </>
  );
}

export function Section({ id, children }) {
  return (
    <div className="snap-section" data-section={id}>
      {children}
    </div>
  );
}

export default MainLayout;
