import { FaArrowLeft, FaPlus } from "react-icons/fa";
import "../css/Dashboard.css";
import "../css/layout.css";
import "../css/MainLayout.css";
import "../css/Supplier.css";
import Navbar from "../components/Navbar";
import TopBar from "../components/TopBar";
import SupplierTable from "../components/SupplierTable";
import { usePageTransition } from "../hooks/usePageTransition";

function Supplier() {
  const { wrapRef, navigateWithTransition } = usePageTransition();

  return (
    <div className="supplier-page page-transition-wrap" ref={wrapRef}>

      <TopBar userName="Nischal Baral" />

      {/* BACK + TITLE */}
      <div className="supplier-header">
        <button
          className="supplier-back-btn"
          onClick={() => navigateWithTransition("/dashboard")}
        >
          <FaArrowLeft />
        </button>
        <h1 className="supplier-page-title">Suppliers</h1>
      </div>

      {/* FORM + TABLE COMPONENT */}
      <SupplierTable />

      {/* FAB — matches Dashboard style, focuses the supplier name input */}
      <button
        className="snap-fab"
        onClick={() => document.querySelector(".supplier-input")?.focus()}
        title="Add supplier"
      >
        <FaPlus />
      </button>

      <Navbar />
    </div>
  );
}

export default Supplier;
