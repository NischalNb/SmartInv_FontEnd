import { FaArrowLeft } from "react-icons/fa";
import "../css/Dashboard.css";
import "../css/layout.css";
import Navbar from "../components/Navbar";
import TopBar from "../components/TopBar";
import ProductTable from "../components/ProductTable";
import { usePageTransition } from "../hooks/usePageTransition";

function ProductList() {
  const { wrapRef, navigateWithTransition } = usePageTransition();

  return (
    <div className="dashboard page-transition-wrap" ref={wrapRef}>
      <TopBar userName="Nischal Baral" />
      <Navbar />

      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
        <FaArrowLeft
          style={{ cursor: "pointer", fontSize: "20px", color: "#2563eb" }}
          onClick={() => navigateWithTransition("/dashboard")}
        />
        <h2 style={{ margin: 0, color: "#0f172a" }}>Products</h2>
      </div>

      <ProductTable />
    </div>
  );
}

export default ProductList;
