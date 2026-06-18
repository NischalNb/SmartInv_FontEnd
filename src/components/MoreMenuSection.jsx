import { FaChevronRight, FaChevronDown } from "react-icons/fa";


function MoreMenuRow({ icon, iconClass, title, sub, onClick, toggle, expanded, noArrow }) {
  return (
    <div className="more-menu-row" onClick={onClick}>
      <div className={`more-menu-icon ${iconClass}`}>{icon}</div>

      <div className="more-menu-text">
        <p className="more-menu-title">{title}</p>
        {sub && <p className="more-menu-sub">{sub}</p>}
      </div>

      {toggle ? (
        <label className="more-toggle" onClick={(e) => e.stopPropagation()}>
          <input
            type="checkbox"
            checked={toggle.checked}
            onChange={toggle.onChange}
          />
          <span className="more-toggle-track" />
        </label>
      ) : !noArrow ? (
        expanded
          ? <FaChevronDown className="more-menu-arrow" />
          : <FaChevronRight className="more-menu-arrow" />
      ) : null}
    </div>
  );
}


function MoreMenuSection({ children }) {
  return <div className="more-menu-card">{children}</div>;
}

export { MoreMenuRow, MoreMenuSection };
