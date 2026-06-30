import { Routes, Route, Navigate } from "react-router-dom";
import Login from "../pages/Login";
import Register from "../pages/Register";
import MainApp from "../pages/MainApp";
import ProductList from "../pages/ProductList";
import Notifications from "../pages/Notifications";
import Supplier from "../pages/Supplier";
import Categories from "../pages/Categories";
import ProfitLoss from "../pages/ProfitLoss";
import MyPlan from "../pages/MyPlan";
import AboutApp from "../pages/AboutApp";
import TermsConditions from "../pages/TermsConditions";
import StockIn from "../pages/StockIn";
import StockOut from "../pages/StockOut";
import Credit from "../pages/Credit";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login"    element={<Login />} />
      <Route path="/signup"   element={<Register />} />

      {/* ── All 4 nav-tab paths render the same MainApp shell ── */}
      <Route path="/dashboard" element={<MainApp />} />
      <Route path="/inventory" element={<MainApp />} />
      <Route path="/reports"   element={<MainApp />} />
      <Route path="/more"      element={<MainApp />} />

      {/* ── Standalone pages (navigated to from within the app) ── */}
      <Route path="/products"      element={<ProductList />} />
      <Route path="/notifications" element={<Notifications />} />
      <Route path="/supplier"      element={<Supplier />} />
      <Route path="/categories"    element={<Categories />} />
      <Route path="/profit-loss"   element={<ProfitLoss />} />
      <Route path="/my-plan"       element={<MyPlan />} />
      <Route path="/about"         element={<AboutApp />} />
      <Route path="/terms"         element={<TermsConditions />} />
      <Route path="/stock-in"      element={<StockIn />} />
      <Route path="/stock-out"     element={<StockOut />} />
      <Route path="/credit"        element={<Credit />} />
    </Routes>
  );
}

export default App;
