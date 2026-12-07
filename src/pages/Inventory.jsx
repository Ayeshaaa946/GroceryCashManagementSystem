import { useState, useEffect } from "react";
import { Search, RefreshCw } from "lucide-react";
import api from "../services/api";

function Inventory() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const getList = (data) => {
    if (Array.isArray(data)) return data;
    return data?.$values || data?.data || data?.items || [];
  };

  const loadInventory = async () => {
    try {
      setLoading(true);

      const [inventoryResponse, productResponse, categoryResponse] =
        await Promise.all([
          api.get("/Inventory"),
          api.get("/Product"),
          api.get("/Category")
        ]);

      const inventoryData = getList(inventoryResponse.data);
      const products = getList(productResponse.data);
      const categories = getList(categoryResponse.data);

      const formattedItems = inventoryData.map(inventory => {
        const product = products.find(
          p => Number(p.productID ?? p.ProductID) === Number(inventory.productID)
        );

        const category = categories.find(
          c => Number(c.categoryID ?? c.CategoryID) ===
            Number(product?.categoryID ?? product?.CategoryID)
        );

        return {
          id: inventory.inventoryID,
          productID: inventory.productID,
          name: product?.productName ?? product?.ProductName ?? "Unknown Product",
          category: category?.categoryName ?? category?.CategoryName ?? "—",
          stock: Number(inventory.quantity),
          minimum: Number(inventory.reorderLevel)
        };
      });

      setItems(formattedItems);
    } catch (error) {
      console.error("LOAD INVENTORY ERROR:", error);
      console.error("SERVER RESPONSE:", error.response?.data);

      alert(
        error.response?.data?.message ||
        error.message ||
        "Could not load inventory."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  const lowStockItems = items.filter(
    item => item.stock <= item.minimum
  );

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h2>Inventory</h2>
          <p>Monitor product stock and availability</p>
        </div>

        <button className="add-button" onClick={loadInventory}>
          <RefreshCw size={18} /> Refresh Inventory
        </button>
      </div>

      <div className="product-summary">
        <div className="summary-box">
          <span>Total Items</span>
          <h3>{items.length}</h3>
        </div>

        <div className="summary-box">
          <span>Total Stock Units</span>
          <h3>
            {items.reduce((sum, item) => sum + item.stock, 0)}
          </h3>
        </div>

        <div className="summary-box">
          <span>Low Stock Items</span>
          <h3>{lowStockItems.length}</h3>
        </div>
      </div>

      <div className="product-toolbar">
        <Search size={18} />
        <input
          placeholder="Search inventory..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Product</th>
              <th>Category</th>
              <th>Available Stock</th>
              <th>Minimum Stock</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6">Loading inventory...</td>
              </tr>
            ) : (
              <>
                {filteredItems.map(item => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{item.name}</td>
                    <td>{item.category}</td>
                    <td>{item.stock}</td>
                    <td>{item.minimum}</td>
                    <td>
                      {item.stock <= item.minimum
                        ? "Low Stock"
                        : "Available"}
                    </td>
                  </tr>
                ))}

                {filteredItems.length === 0 && (
                  <tr>
                    <td colSpan="6">No inventory items found.</td>
                  </tr>
                )}
              </>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Inventory;