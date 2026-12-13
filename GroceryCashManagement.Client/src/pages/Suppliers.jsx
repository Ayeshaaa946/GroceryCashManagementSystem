import { useState, useEffect } from "react";
import { Plus, Search, Pencil, Trash2, X } from "lucide-react";
import api from "../services/api";

function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: ""
  });

  const getList = (data) => {
    if (Array.isArray(data)) return data;
    return data?.$values || data?.data || data?.suppliers || [];
  };

  const loadSuppliers = async () => {
    try {
      const response = await api.get("/Supplier");
      const data = getList(response.data);

      setSuppliers(
        data.map(supplier => ({
          id: supplier.supplierID ?? supplier.SupplierID,
          name: supplier.supplierName ?? supplier.SupplierName ?? "",
          phone: supplier.phone ?? supplier.Phone ?? "",
          email: "—",
          address: supplier.address ?? supplier.Address ?? ""
        }))
      );
    } catch (error) {
      console.error("LOAD SUPPLIERS ERROR:", error);
      alert(
        error.response?.data?.message ||
        error.message ||
        "Could not load suppliers."
      );
    }
  };

  useEffect(() => {
    loadSuppliers();
  }, []);

  const filteredSuppliers = suppliers.filter(supplier =>
    supplier.name.toLowerCase().includes(search.toLowerCase())
  );

  const openForm = (supplier = null) => {
    setEditingId(supplier ? supplier.id : null);

    setForm(
      supplier
        ? {
            name: supplier.name,
            phone: supplier.phone,
            address: supplier.address
          }
        : { name: "", phone: "", address: "" }
    );

    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const requestData = {
      supplierName: form.name.trim(),
      phone: form.phone.trim(),
      address: form.address.trim()
    };

    try {
      if (editingId !== null) {
        await api.put(`/Supplier/${editingId}`, requestData);
      } else {
        await api.post("/Supplier", requestData);
      }

      setShowForm(false);
      setEditingId(null);
      setForm({ name: "", phone: "", address: "" });

      await loadSuppliers();
    } catch (error) {
      console.error("SUPPLIER SAVE ERROR:", error);
      console.error("SERVER RESPONSE:", error.response?.data);

      const serverError = error.response?.data;

      alert(
        typeof serverError === "string"
          ? serverError
          : serverError
            ? JSON.stringify(serverError, null, 2)
            : error.message
      );
    }
  };

  const deleteSupplier = async (id) => {
    if (window.confirm("Delete this supplier?")) {
      try {
        await api.delete(`/Supplier/${id}`);
        await loadSuppliers();
      } catch (error) {
        console.error("DELETE SUPPLIER ERROR:", error);
        console.error("SERVER RESPONSE:", error.response?.data);

        const serverError = error.response?.data;

        alert(
          typeof serverError === "string"
            ? serverError
            : serverError
              ? JSON.stringify(serverError, null, 2)
              : error.message
        );
      }
    }
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h2>Suppliers</h2>
          <p>Manage your grocery suppliers</p>
        </div>

        <button className="add-button" onClick={() => openForm()}>
          <Plus size={18} /> Add Supplier
        </button>
      </div>

      <div className="product-summary">
        <div className="summary-box">
          <span>Total Suppliers</span>
          <h3>{suppliers.length}</h3>
        </div>
      </div>

      <div className="product-toolbar">
        <Search size={18} />
        <input
          placeholder="Search suppliers..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Supplier ID</th>
              <th>Supplier Name</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Address</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredSuppliers.map(supplier => (
              <tr key={supplier.id}>
                <td>{supplier.id}</td>
                <td>{supplier.name}</td>
                <td>{supplier.phone || "—"}</td>
                <td>{supplier.email}</td>
                <td>{supplier.address || "—"}</td>

                <td>
                  <div className="action-buttons">
                    <button onClick={() => openForm(supplier)}>
                      <Pencil size={17} />
                    </button>

                    <button onClick={() => deleteSupplier(supplier.id)}>
                      <Trash2 size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {filteredSuppliers.length === 0 && (
              <tr>
                <td colSpan="6">No suppliers found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="product-modal">
            <div className="modal-header">
              <h3>{editingId !== null ? "Edit Supplier" : "Add Supplier"}</h3>

              <button onClick={() => setShowForm(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Supplier Name</label>
              <input
                required
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Enter supplier name"
              />

              <label>Phone Number</label>
              <input
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
                placeholder="Enter phone number"
              />

              <label>Address</label>
              <input
                value={form.address}
                onChange={e => setForm({ ...form, address: e.target.value })}
                placeholder="Enter address"
              />

              <div className="modal-actions">
                <button type="button" onClick={() => setShowForm(false)}>
                  Cancel
                </button>

                <button type="submit">
                  {editingId !== null ? "Update" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Suppliers;