import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../css/Dashboard.css";
import "../css/Sidebar.css";
import Navbar from "../components/Navbar";
import TopBar from "../components/TopBar";

import { FaBox, FaArrowDown, FaArrowUp, FaMoneyBill, FaChartLine, FaTruck, FaThLarge, FaPlus } from "react-icons/fa";

function Dashboard() {
  const navigate = useNavigate();

  return (
    <div className="dashboard with-sidebar">
      <TopBar userName="Nischal Baral" />
      <Navbar />

      <div className="summary-card">
        <div className="summary-item" onClick={() => navigate("/inventory")} style={{ cursor: "pointer" }}>
          <FaBox /><h2>0</h2><span>Total Items</span>
        </div>
        <div className="divider"></div>
        <div className="summary-item" onClick={() => navigate("/inventory")} style={{ cursor: "pointer" }}>
          <FaArrowDown /><h2>0</h2><span>Stock In</span>
        </div>
        <div className="divider"></div>
        <div className="summary-item" onClick={() => navigate("/inventory")} style={{ cursor: "pointer" }}>
          <FaArrowUp /><h2>0</h2><span>Stock Out</span>
        </div>
      </div>

      <div className="overview">
        <div className="overview-header">
          <h2>This Month Overview</h2>
          <span onClick={() => navigate("/profit-loss")} style={{ cursor: "pointer" }}>Charts ›</span>
        </div>
        <div className="profit-badge">● Profit</div>
        <div className="overview-grid">
          <div className="overview-item"><FaBox /><h3>Rs. 0</h3><p>Sales</p></div>
          <div className="overview-item"><FaMoneyBill /><h3>Rs. 0</h3><p>Cost</p></div>
          <div className="overview-item"><FaMoneyBill /><h3>Rs. 0</h3><p>Paid</p></div>
          <div className="overview-item"><FaChartLine /><h3>Rs. 0</h3><p>Profit</p></div>
        </div>
      </div>

      <h2 className="section-title">Quick Actions</h2>
      <div className="actions-grid">

        <div className="action action--add" onClick={() => navigate("/products")}>
          <div className="action-icon-pill"><FaBox /></div>
          <span>Add Items</span>
        </div>

        <div className="action action--stockin" onClick={() => navigate("/stock-in")}>
          <div className="action-icon-pill"><FaArrowDown /></div>
          <span>Stock In</span>
        </div>

        <div className="action action--stockout" onClick={() => navigate("/stock-out")}>
          <div className="action-icon-pill"><FaArrowUp /></div>
          <span>Stock Out</span>
        </div>

        <div className="action action--credit" onClick={() => navigate("/credit")}>
          <div className="action-icon-pill"><FaMoneyBill /></div>
          <span>Credit</span>
        </div>

        <div className="action action--supplier" onClick={() => navigate("/supplier")}>
          <div className="action-icon-pill"><FaTruck /></div>
          <span>Supplier</span>
        </div>

        <div className="action action--category" onClick={() => navigate("/categories")}>
          <div className="action-icon-pill"><FaThLarge /></div>
          <span>Category</span>
        </div>

      </div>

      <h2 className="section-title">Recent Activity</h2>
      <p className="activity">No recent activity</p>

      <button className="fab" onClick={() => navigate("/products")} title="Add new item">
        <FaPlus />
      </button>

    </div>
  );
}

export default Dashboard;
