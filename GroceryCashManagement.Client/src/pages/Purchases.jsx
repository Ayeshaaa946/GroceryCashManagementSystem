import { useState, useEffect } from "react";
import { Plus, Search, X, RefreshCw } from "lucide-react";
import api from "../services/api";

function getList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.$values)) return data.$values;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.items)) return data.items;
  return [];
}

function Purchases() {
  const [purchases, setPurchases] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    supplierID: "",
    productID: "",
    quantity: "",
    unitCost: ""
  });

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [purchaseRes, supplierRes, productRes] = await Promise.all([
        api.get("/Purchase"),
        api.get("/Supplier"),
        api.get("/Product")
      ]);

      setPurchases(getList(purchaseRes.data));
      setSuppliers(getList(supplierRes.data));
      setProducts(getList(productRes.data));
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load purchase data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getSupplierName = (supplierID) => {
    const supplier = suppliers.find(
      item => item.supplierID === supplierID
    );

    return supplier?.supplierName || `Supplier ${supplierID}`;
  };

  const getProductName = (productID) => {
    const product = products.find(
      item => item.productID === productID
    );

    return product?.productName || `Product ${productID}`;
  };

  const filteredPurchases = purchases.filter(purchase => {
    const supplierName = getSupplierName(purchase.supplierID);
    const items = getList(purchase.items);

    const productNames = items.map(item =>
      getProductName(item.productID)
    ).join(" ");

    return (
      supplierName.toLowerCase().includes(search.toLowerCase()) ||
      productNames.toLowerCase().includes(search.toLowerCase()) ||
      String(purchase.purchaseID).includes(search)
    );
  });

  const total = purchases.reduce(
    (sum, purchase) => sum + Number(purchase.totalAmount || 0),
    0
  );

  const openForm = () => {
    setForm({
      supplierID: "",
      productID: "",
      quantity: "",
      unitCost: ""
    });
    setError("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const purchaseData = {
        supplierID: Number(form.supplierID),
        userID: 1,
        items: [
          {
            productID: Number(form.productID),
            quantity: Number(form.quantity),
            unitCost: Number(form.unitCost)
          }
        ]
      };

      await api.post("/Purchase", purchaseData);

      setShowForm(false);
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save purchase. Please check the entered details."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h2>Purchases</h2>
          <p>Manage stock purchases from suppliers</p>
        </div>

        <button className="add-button" onClick={openForm}>
          <Plus size={18} /> Add Purchase
        </button>
      </div>

      <div className="product-summary">
        <div className="summary-box">
          <span>Total Purchase Records</span>
          <h3>{purchases.length}</h3>
        </div>

        <div className="summary-box">
          <span>Total Purchase Value</span>
          <h3>Rs. {total.toLocaleString()}</h3>
        </div>
      </div>

      <div className="product-toolbar">
        <Search size={18} />
        <input
          placeholder="Search supplier or product..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <button onClick={loadData} title="Refresh">
          <RefreshCw size={17} />
        </button>
      </div>

      {error && !showForm && (
        <p className="error-message">{error}</p>
      )}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Purchase ID</th>
              <th>Supplier</th>
              <th>Product</th>
              <th>Quantity</th>
              <th>Unit Cost</th>
              <th>Total</th>
              <th>Date</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8">Loading purchases...</td>
              </tr>
            ) : filteredPurchases.length === 0 ? (
              <tr>
                <td colSpan="8">No purchases found.</td>
              </tr>
            ) : (
              filteredPurchases.map(purchase => {
                const items = getList(purchase.items);

                return (
                  <tr key={purchase.purchaseID}>
                    <td>{purchase.purchaseID}</td>

                    <td>
                      {getSupplierName(purchase.supplierID)}
                    </td>

                    <td>
                      {items.length > 0
                        ? items.map(item =>
                            getProductName(item.productID)
                          ).join(", ")
                        : "—"}
                    </td>

                    <td>
                      {items.length > 0
                        ? items.map(item => item.quantity).join(", ")
                        : "—"}
                    </td>

                    <td>
                      {items.length > 0
                        ? items.map(item =>
                            `Rs. ${Number(item.unitCost || 0).toLocaleString()}`
                          ).join(", ")
                        : "—"}
                    </td>

                    <td>
                      Rs. {Number(purchase.totalAmount || 0).toLocaleString()}
                    </td>

                    <td>
                      {purchase.purchaseDate
                        ? new Date(purchase.purchaseDate).toLocaleDateString()
                        : "—"}
                    </td>

                    <td>{purchase.status || "—"}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="product-modal">
            <div className="modal-header">
              <h3>Add Purchase</h3>

              <button onClick={() => setShowForm(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Supplier Name</label>
              <select
                required
                value={form.supplierID}
                onChange={e =>
                  setForm({ ...form, supplierID: e.target.value })
                }
              >
                <option value="">Select Supplier</option>

                {suppliers.map(supplier => (
                  <option
                    key={supplier.supplierID}
                    value={supplier.supplierID}
                  >
                    {supplier.supplierName}
                  </option>
                ))}
              </select>

              <label>Product Name</label>
              <select
                required
                value={form.productID}
                onChange={e =>
                  setForm({ ...form, productID: e.target.value })
                }
              >
                <option value="">Select Product</option>

                {products.map(product => (
                  <option
                    key={product.productID}
                    value={product.productID}
                  >
                    {product.productName}
                  </option>
                ))}
              </select>

              <label>Quantity</label>
              <input
                type="number"
                min="0.01"
                step="any"
                required
                value={form.quantity}
                onChange={e =>
                  setForm({ ...form, quantity: e.target.value })
                }
              />

              <label>Unit Cost (Rs.)</label>
              <input
                type="number"
                min="0"
                step="any"
                required
                value={form.unitCost}
                onChange={e =>
                  setForm({ ...form, unitCost: e.target.value })
                }
              />

              {error && (
                <p className="error-message">{error}</p>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save Purchase"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Purchases;