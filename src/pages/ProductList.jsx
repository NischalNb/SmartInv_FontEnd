import { FaArrowLeft } from "react-icons/fa";
import "../css/Dashboard.css";
import "../css/layout.css";
import "../css/Sidebar.css";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import ProductTable from "../components/ProductTable";
import { usePageTransition } from "../hooks/usePageTransition";

function ProductList() {
  const { wrapRef, navigateWithTransition } = usePageTransition();

  return (
    <>
      {/* Sidebar is a sibling of the animated wrapper so 3D transforms
          on the page don't create a stacking context that traps it */}
      <Sidebar />

      <div className="dashboard with-sidebar" ref={wrapRef}>
        <TopBar userName="Nischal Baral" />

        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
          <FaArrowLeft
            style={{ cursor: "pointer", fontSize: "20px", color: "#7c5a3a" }}
            onClick={() => navigateWithTransition("/dashboard")}
          />
          <h2 style={{ margin: 0, color: "#0f172a" }}>Products</h2>
        </div>

        <ProductTable />
      </div>
    </>
  );
}

export default ProductList;
