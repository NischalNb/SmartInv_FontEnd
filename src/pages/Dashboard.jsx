import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../css/Dashboard.css";
import Navbar from "../components/Navbar";
import TopBar from "../components/TopBar";

import { FaBox, FaArrowDown, FaArrowUp, FaMoneyBill, FaChartLine, FaTruck, FaThLarge, FaPlus } from "react-icons/fa";

function Dashboard() {
  const navigate = useNavigate();
  const [fabSpinning,   setFabSpinning]   = useState(false);
  const [truckActive,   setTruckActive]   = useState(false);
  const [boxActive,     setBoxActive]     = useState(false);
  const [stockInAnim,   setStockInAnim]   = useState(false);
  const [stockOutAnim,  setStockOutAnim]  = useState(false);
  const [coinAnim,      setCoinAnim]      = useState(false);
  const [gridAnim,      setGridAnim]      = useState(false);

  const handleFabClick = () => {
    setFabSpinning(true);
    setTimeout(() => { setFabSpinning(false); navigate("/products"); }, 500);
  };

  const triggerAnim = (setter, callback, duration = 1000) => {
    setter(true);
    setTimeout(() => { setter(false); callback(); }, duration);
  };

  const handleSupplierClick  = () => triggerAnim(setTruckActive,  () => navigate("/supplier"), 1400);
  const handleAddItemsClick  = () => triggerAnim(setBoxActive,    () => navigate("/products"), 800);
  const handleStockInClick   = () => triggerAnim(setStockInAnim,  () => navigate("/inventory"), 700);
  const handleStockOutClick  = () => triggerAnim(setStockOutAnim, () => navigate("/inventory"), 700);
  const handleCreditClick    = () => triggerAnim(setCoinAnim,     () => alert("Credit coming soon"), 900);
  const handleCategoryClick  = () => triggerAnim(setGridAnim,     () => navigate("/categories"), 800);

  return (
    <div className="dashboard">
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

        {/* ADD ITEMS — box drops in */}
        <div className="action" onClick={handleAddItemsClick}>
          <div className="action-anim-wrap">
            <FaBox className={boxActive ? "anim-box-drop" : ""} />
          </div>
          <span>Add Items</span>
        </div>

        {/* STOCK IN — arrow bounces down */}
        <div className="action" onClick={handleStockInClick}>
          <div className="action-anim-wrap">
            <FaArrowDown className={stockInAnim ? "anim-bounce-down" : ""} />
          </div>
          <span>Stock In</span>
        </div>

        {/* STOCK OUT — arrow shoots up */}
        <div className="action" onClick={handleStockOutClick}>
          <div className="action-anim-wrap">
            <FaArrowUp className={stockOutAnim ? "anim-shoot-up" : ""} />
          </div>
          <span>Stock Out</span>
        </div>

        {/* CREDIT — coin flip */}
        <div className="action" onClick={handleCreditClick}>
          <div className="action-anim-wrap">
            <FaMoneyBill className={coinAnim ? "anim-coin-flip" : ""} />
          </div>
          <span>Credit</span>
        </div>

        {/* SUPPLIER — truck drives across */}
        <div className="action supplier-action" onClick={handleSupplierClick}>
          {truckActive ? (
            <div className="truck-in-card">
              <FaTruck className="truck-moving" />
            </div>
          ) : (
            <div className="action-anim-wrap"><FaTruck /></div>
          )}
          <span>Supplier</span>
        </div>

        {/* CATEGORY — grid shuffle */}
        <div className="action" onClick={handleCategoryClick}>
          <div className="action-anim-wrap">
            <FaThLarge className={gridAnim ? "anim-grid-shuffle" : ""} />
          </div>
          <span>Category</span>
        </div>

      </div>

      <h2 className="section-title">Recent Activity</h2>
      <p className="activity">No recent activity</p>

      <button className={`fab${fabSpinning ? " spinning" : ""}`} onClick={handleFabClick} title="Add new item">
        <FaPlus />
      </button>
    </div>
  );
}

export default Dashboard;
