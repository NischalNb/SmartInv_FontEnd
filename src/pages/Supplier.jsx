import { FaArrowLeft, FaPlus } from "react-icons/fa";
import "../css/Dashboard.css";
import "../css/layout.css";
import "../css/MainLayout.css";
import "../css/Supplier.css";
import "../css/Sidebar.css";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import SupplierTable from "../components/SupplierTable";
import { usePageTransition } from "../hooks/usePageTransition";

function Supplier() {
  const { wrapRef, navigateWithTransition } = usePageTransition();

  return (
    <>
      <Sidebar />

      <div className="supplier-page with-sidebar" ref={wrapRef}>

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

        {/* FAB */}
        <button
          className="snap-fab"
          onClick={() => document.querySelector(".supplier-input")?.focus()}
          title="Add supplier"
        >
          <FaPlus />
        </button>

      </div>
    </>
  );
}

export default Supplier;
