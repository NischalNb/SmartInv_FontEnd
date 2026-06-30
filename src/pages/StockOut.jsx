import { useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import "../css/StockForm.css";
import "../css/Sidebar.css";
import Sidebar from "../components/Sidebar";
import StockOutForm from "../components/StockOutForm";

function StockOut() {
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
          <h1 className="stock-page-title">Stock Out</h1>
        </div>

        <StockOutForm onSuccess={() => navigate("/dashboard")} />

      </div>
    </>
  );
}

export default StockOut;
