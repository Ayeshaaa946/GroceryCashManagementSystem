import { useState, useEffect } from "react";
import { Plus, Search, Pencil, Trash2, X } from "lucide-react";
import api from "../services/api";

function Categories() {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: "" });

  const loadCategories = async () => {
    try {
      const response = await api.get("/Category");

      const data = response.data;
      const categoryList = Array.isArray(data)
        ? data
        : data?.$values || data?.data || data?.categories || [];

      setCategories(
        categoryList.map(category => ({
          id: category.categoryID ?? category.CategoryID ?? category.id,
          name: category.categoryName ?? category.CategoryName ?? "",
          description: "—"
        }))
      );
    } catch (error) {
      console.error("LOAD CATEGORIES ERROR:", error);
      alert(
        error.response?.data?.message ||
        error.message ||
        "Could not load categories."
      );
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(search.toLowerCase())
  );

  const openAddForm = () => {
    setEditingId(null);
    setForm({ name: "" });
    setShowForm(true);
  };

  const openEditForm = (category) => {
    setEditingId(category.id);
    setForm({ name: category.name });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const requestData = {
      categoryName: form.name.trim()
    };

    try {
      if (editingId !== null) {
        await api.put(`/Category/${editingId}`, requestData);
      } else {
        await api.post("/Category", requestData);
      }

      setShowForm(false);
      setEditingId(null);
      setForm({ name: "" });

      await loadCategories();
    } catch (error) {
      console.error("CATEGORY SAVE ERROR:", error);
      console.error("SERVER RESPONSE:", error.response?.data);
      console.error("STATUS CODE:", error.response?.status);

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

  const deleteCategory = async (id) => {
    if (window.confirm("Delete this category?")) {
      try {
        await api.delete(`/Category/${id}`);
        await loadCategories();
      } catch (error) {
        console.error("DELETE CATEGORY ERROR:", error);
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
          <h2>Categories</h2>
          <p>Organize your grocery products by category</p>
        </div>

        <button className="add-button" onClick={openAddForm}>
          <Plus size={18} /> Add Category
        </button>
      </div>

      <div className="product-summary">
        <div className="summary-box">
          <span>Total Categories</span>
          <h3>{categories.length}</h3>
        </div>
      </div>

      <div className="product-toolbar">
        <Search size={18} />
        <input
          placeholder="Search categories..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Category ID</th>
              <th>Category Name</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredCategories.map(category => (
              <tr key={category.id}>
                <td>{category.id}</td>
                <td>{category.name}</td>
                <td>{category.description}</td>
                <td>
                  <div className="action-buttons">
                    <button onClick={() => openEditForm(category)}>
                      <Pencil size={17} />
                    </button>

                    <button onClick={() => deleteCategory(category.id)}>
                      <Trash2 size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {filteredCategories.length === 0 && (
              <tr>
                <td colSpan="4">No categories found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="product-modal">
            <div className="modal-header">
              <h3>{editingId !== null ? "Edit Category" : "Add Category"}</h3>

              <button onClick={() => setShowForm(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Category Name</label>

              <input
                value={form.name}
                onChange={e => setForm({ name: e.target.value })}
                placeholder="Enter category name"
                required
              />

              <div className="modal-actions">
                <button type="button" onClick={() => setShowForm(false)}>
                  Cancel
                </button>

                <button type="submit">
                  {editingId !== null ? "Update Category" : "Save Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Categories;