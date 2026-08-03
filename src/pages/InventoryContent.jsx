import { useEffect, useState, useRef } from "react";
import { FaSearch, FaChevronDown, FaFilePdf, FaSpinner } from "react-icons/fa";
import TopBar from "../components/TopBar";
import { getInventory } from "../services/inventoryService";
import { getCategories } from "../services/categoryService";
import "../css/Inventory.css";
import { exportElementAsPdf } from "../services/exportPdf";

function InventoryContent() {
  const contentRef = useRef(null);
  const [search,           setSearch]           = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Category");
  const [showCategoryDrop, setShowCategoryDrop]  = useState(false);

  const [items, setItems]           = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState("");
  const [exporting, setExporting]   = useState(false);

  const handleExportPdf = () => {
    exportElementAsPdf(contentRef.current, "inventory", {
      onStart: () => setExporting(true),
      onDone:  () => setExporting(false),
    });
  };

  useEffect(() => {
    Promise.all([getInventory(), getCategories()])
      .then(([invRes, catRes]) => {
        setItems(invRes?.data || []);
        setCategories(catRes?.data || []);
      })
      .catch((err) => setError(err.message || "Failed to load inventory"))
      .finally(() => setLoading(false));
  }, []);

  const categoryNames = ["All Category", ...categories.map((c) => c.category_name)];

  const filtered = items.filter((item) => {
    const matchSearch =
      item.product_name.toLowerCase().includes(search.toLowerCase()) ||
      (item.category_name || "").toLowerCase().includes(search.toLowerCase());
    const matchCat = selectedCategory === "All Category" || item.category_name === selectedCategory;
    return matchSearch && matchCat;
  });

  return (
    <div className="inventory-page" ref={contentRef}>
      <TopBar userName="Nischal Baral" />

      <div className="inventory-header">
        <h1 className="inventory-title">Inventory</h1>
        <button
          className={`inv-pdf-btn${exporting ? " inv-pdf-btn--loading" : ""}`}
          onClick={handleExportPdf}
          disabled={exporting || loading}
          title="Export as PDF"
        >
          {exporting ? <FaSpinner className="pdf-btn-spinner" /> : <FaFilePdf />}
        </button>
      </div>

      <div className="inventory-search">
        <FaSearch className="search-icon" />
        <input
          type="text"
          placeholder="Search items..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="category-filter-wrap">
        <button
          className="category-filter-btn"
          onClick={() => setShowCategoryDrop(!showCategoryDrop)}
        >
          {selectedCategory}
          <FaChevronDown style={{ fontSize: "11px", marginLeft: "6px" }} />
        </button>

        {showCategoryDrop && (
          <div className="category-dropdown">
            {categoryNames.map((cat) => (
              <div
                key={cat}
                className={`category-option${selectedCategory === cat ? " selected" : ""}`}
                onClick={() => { setSelectedCategory(cat); setShowCategoryDrop(false); }}
              >
                {cat}
              </div>
            ))}
          </div>
        )}
      </div>

      {error && <p style={{ color: "#ef4444", padding: "0 16px" }}>{error}</p>}

      <div className="inventory-list">
        {loading ? (
          <p className="inv-empty">Loading inventory…</p>
        ) : filtered.length === 0 ? (
          <p className="inv-empty">No items found.</p>
        ) : (
          filtered.map((item) => (
            <div className="inventory-card" key={item.product_id}>
              <div className="inv-card-left-bar" />
              <div className="inv-card-info">
                <p className="inv-card-name">{item.product_name}</p>
                <p className="inv-card-category">{item.category_name || "—"}</p>
              </div>
              <div className="inv-card-stock">
                <span className="inv-stock-label">Stock</span>
                <span className={`inv-stock-value${item.total_stock === 0 ? " zero" : item.total_stock < 5 ? " low" : ""}`}>
                  {item.total_stock}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default InventoryContent;
