import { useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FaHome, FaBox, FaChartBar, FaThLarge } from "react-icons/fa";

const NAV_ITEMS = [
  { id: "dashboard", icon: <FaHome />,     label: "Home",      path: "/dashboard" },
  { id: "inventory", icon: <FaBox />,      label: "Inventory", path: "/inventory" },
  { id: "reports",   icon: <FaChartBar />, label: "Report",    path: "/reports"   },
  { id: "more",      icon: <FaThLarge />,  label: "More",      path: "/more"      },
];

function MainLayout({ children, active, onSnap, scrollRef }) {
  const navigate    = useNavigate();
  const rafRef      = useRef(null);

  /* ── 3D parallax effect on scroll ── */
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    let isScrolling = null;

    const update3D = () => {
      const sections = container.querySelectorAll(".snap-section");
      const cw       = container.clientWidth;
      const scrollX  = container.scrollLeft;

      sections.forEach((section, i) => {
        const offset = (scrollX - i * cw) / cw;
        const absOff = Math.abs(offset);

        if (absOff >= 1) {
          section.style.opacity   = "0";
          section.style.transform = "none";
          section.style.filter    = "none";
          return;
        }

        const rotY   = offset * -18;
        const scaleV = 1 - absOff * 0.08;
        const transZ = absOff * -50;
        const opac   = 1 - absOff * 0.5;

        section.style.transform =
          `perspective(900px) rotateY(${rotY}deg) scale(${scaleV}) translateZ(${transZ}px)`;
        section.style.opacity = Math.max(0.5, opac);
        section.style.filter  = absOff > 0.02
          ? `brightness(${1 - absOff * 0.15})`
          : "none";
      });
    };

    const onScroll = () => {

      container.querySelectorAll(".snap-section").forEach((s) => {
        s.style.transition = "none";
      });

      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(update3D);

      /* re-enable the settle transition once scrolling stops */
      clearTimeout(isScrolling);
      isScrolling = setTimeout(() => {
        container.querySelectorAll(".snap-section").forEach((s) => {
          s.style.transition =
            "transform .35s cubic-bezier(.34,1.2,.64,1), opacity .25s ease, filter .25s ease";
        });
       
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        rafRef.current = requestAnimationFrame(update3D);
      }, 80);
    };

    update3D();

    container.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      container.removeEventListener("scroll", onScroll);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      clearTimeout(isScrolling);
    };
  }, [scrollRef]);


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

  
  const scrollTo = useCallback(
    (id) => {
      const container = scrollRef.current;
      if (!container) return;
      const target = container.querySelector(`[data-section="${id}"]`);
      if (target) target.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
    },
    [scrollRef]
  );

  const handleNavClick = (item) => {
    scrollTo(item.id);
    navigate(item.path, { replace: true });
  };

  return (
    <>
      {/* ── HORIZONTAL SCROLL SNAP CONTAINER ── */}
      <div className="snap-container" ref={scrollRef}>
        {children}
      </div>

      {/* ── BOTTOM NAV ── */}
      <div className="bottom-nav-wrap">
        <div className="bottom-nav-notch" />
        <div className="bottom-nav">
          {NAV_ITEMS.slice(0, 2).map((item) => (
            <div
              key={item.id}
              className={`nav-item${active === item.id ? " active" : ""}`}
              onClick={() => handleNavClick(item)}
            >
              {item.icon}
              <span>{item.label}</span>
            </div>
          ))}

          {/* FAB spacer */}
          <div style={{ width: "62px" }} />

          {NAV_ITEMS.slice(2).map((item) => (
            <div
              key={item.id}
              className={`nav-item${active === item.id ? " active" : ""}`}
              onClick={() => handleNavClick(item)}
            >
              {item.icon}
              <span>{item.label}</span>
            </div>
          ))}
        </div>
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
