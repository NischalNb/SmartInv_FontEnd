import { useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import "../css/StockForm.css";
import "../css/Sidebar.css";
import Sidebar from "../components/Sidebar";
import StockInForm from "../components/StockInForm";

function StockIn() {
  const navigate = useNavigate();

  return (
    <>
      <Sidebar />
      <div className="stock-page with-sidebar">

        <div className="stock-page-header">
          <button
            className="stock-page-back"
            onClick={() => navigate("/dashboard")}
            aria-label="Go back"
          >
            <FaArrowLeft />
          </button>
          <h1 className="stock-page-title">Stock In</h1>
        </div>

        <StockInForm onSuccess={() => navigate("/dashboard")} />

      </div>
    </>
  );
}

export default StockIn;
