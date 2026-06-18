import { useState } from "react";
import { FaSearch, FaChevronDown } from "react-icons/fa";
import TopBar from "../components/TopBar";
import "../css/Inventory.css";

const SAMPLE_ITEMS = [
  { id: 1, name: "New product", category: "Power Tools", stock: 0 },
];

const ALL_CATEGORIES = [
  "All Category", "Bag", "Bag Fastener", "General",
  "Hand Tools", "Measuring Tools", "Paint", "Pin", "Power Tools",
];

function InventoryContent() {
  const [search,            setSearch]            = useState("");
  const [selectedCategory,  setSelectedCategory]  = useState("All Category");
  const [showCategoryDrop,  setShowCategoryDrop]  = useState(false);
  const [items]                                   = useState(SAMPLE_ITEMS);

  const filtered = items.filter((item) => {
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());
    const matchCat = selectedCategory === "All Category" || item.category === selectedCategory;
    return matchSearch && matchCat;
  });

  return (
    <div className="inventory-page">
      <TopBar userName="Nischal Baral" />

      <h1 className="inventory-title">Inventory</h1>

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
            {ALL_CATEGORIES.map((cat) => (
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

      <div className="inventory-list">
        {filtered.length === 0 ? (
          <p className="inv-empty">No items found.</p>
        ) : (
          filtered.map((item) => (
            <div className="inventory-card" key={item.id}>
              <div className="inv-card-left-bar" />
              <div className="inv-card-info">
                <p className="inv-card-name">{item.name}</p>
                <p className="inv-card-category">{item.category}</p>
              </div>
              <div className="inv-card-stock">
                <span className="inv-stock-label">Stock</span>
                <span className={`inv-stock-value${item.stock === 0 ? " zero" : item.stock < 5 ? " low" : ""}`}>
                  {item.stock}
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
