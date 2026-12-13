import { useEffect, useState } from 'react'
import { Plus, Search, Pencil, X } from 'lucide-react'
import api from '../services/api'

function getList(data) {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.data)) return data.data
  if (Array.isArray(data?.products)) return data.products
  if (Array.isArray(data?.categories)) return data.categories
  if (Array.isArray(data?.$values)) return data.$values
  if (Array.isArray(data?.result)) return data.result
  return []
}

function getObject(data) {
  return data?.data || data?.product || data?.result || data
}

function Products() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const emptyForm = {
    productName: '',
    categoryID: '',
    barcode: '',
    purchasePrice: '',
    sellingPrice: '',
    unit: ''
  }

  const [form, setForm] = useState(emptyForm)

  const getProductId = (product) =>
    product.productID ?? product.productId ?? product.id

  const loadProducts = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/Product')
      setProducts(getList(response.data))
    } catch (err) {
      console.error('LOAD PRODUCTS ERROR:', err.response?.data || err)
      setError(
        err.response?.data?.message || 'Could not load products.'
      )
    } finally {
      setLoading(false)
    }
  }

  const loadCategories = async () => {
    try {
      const response = await api.get('/Category')
      setCategories(getList(response.data))
    } catch (err) {
      console.error('LOAD CATEGORIES ERROR:', err.response?.data || err)
    }
  }

  useEffect(() => {
    loadProducts()
    loadCategories()
  }, [])

  const openAddModal = () => {
    setEditingId(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  const openEditModal = async (product) => {
    try {
      const id = getProductId(product)
      const response = await api.get(`/Product/${id}`)
      const selected = getObject(response.data)

      setEditingId(id)

      setForm({
        productName: selected.productName ?? '',
        categoryID: selected.categoryID ?? selected.categoryId ?? '',
        barcode: selected.barcode ?? '',
        purchasePrice: selected.purchasePrice ?? '',
        sellingPrice: selected.sellingPrice ?? '',
        unit: selected.unit ?? ''
      })

      setModalOpen(true)
    } catch (err) {
      console.error('GET PRODUCT ERROR:', err.response?.data || err)
      alert(
        JSON.stringify(err.response?.data || err.message, null, 2)
      )
    }
  }

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const payload = {
      productName: form.productName.trim(),
      categoryID: Number(form.categoryID),
      barcode: form.barcode.trim() || null,
      purchasePrice: Number(form.purchasePrice) || 0,
      sellingPrice: Number(form.sellingPrice) || 0,
      unit: form.unit.trim()
    }

    console.log('PRODUCT PAYLOAD:', payload)

    try {
      if (editingId !== null) {
        await api.put(`/Product/${editingId}`, payload)
      } else {
        await api.post('/Product', payload)
      }

      setModalOpen(false)
      setForm(emptyForm)
      setEditingId(null)

      await loadProducts()

      alert(
        editingId !== null
          ? 'Product updated successfully!'
          : 'Product added successfully!'
      )
    } catch (err) {
      console.error('PRODUCT SAVE ERROR:', err)
      console.error('SERVER RESPONSE:', err.response?.data)
      console.error('STATUS CODE:', err.response?.status)

      const serverError = err.response?.data

      alert(
        typeof serverError === 'string'
          ? serverError
          : serverError
            ? JSON.stringify(serverError, null, 2)
            : err.message
      )
    }
  }

  const filteredProducts = products.filter((product) => {
    const name = product.productName ?? product.name ?? ''
    const barcode = product.barcode ?? ''

    return (
      name.toLowerCase().includes(search.toLowerCase()) ||
      String(barcode).toLowerCase().includes(search.toLowerCase())
    )
  })

  const getCategoryName = (product) => {
    const categoryId = product.categoryID ?? product.categoryId

    const category = categories.find(
      (item) =>
        String(item.categoryID ?? item.categoryId ?? item.id) ===
        String(categoryId)
    )

    return category?.categoryName ?? product.categoryName ?? '—'
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h2>Products</h2>
          <p>Manage your grocery products</p>
        </div>

        <button className="add-button" onClick={openAddModal}>
          <Plus size={18} />
          Add Product
        </button>
      </div>

      <div className="product-summary">
        <div className="summary-box">
          <h3>{products.length}</h3>
          <p>Total Products</p>
        </div>
      </div>

      <div className="product-toolbar">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by product name or barcode..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Product Name</th>
              <th>Category</th>
              <th>Barcode</th>
              <th>Purchase Price</th>
              <th>Selling Price</th>
              <th>Unit</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7">Loading products...</td>
              </tr>
            ) : filteredProducts.length === 0 ? (
              <tr>
                <td colSpan="7">No products found.</td>
              </tr>
            ) : (
              filteredProducts.map((product) => (
                <tr key={getProductId(product)}>
                  <td>{product.productName ?? product.name ?? '—'}</td>
                  <td>{getCategoryName(product)}</td>
                  <td>{product.barcode || '—'}</td>
                  <td>Rs. {product.purchasePrice ?? 0}</td>
                  <td>Rs. {product.sellingPrice ?? 0}</td>
                  <td>{product.unit || '—'}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        onClick={() => openEditModal(product)}
                        title="Edit product"
                      >
                        <Pencil size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="modal-overlay">
          <div className="product-modal">
            <div className="modal-header">
              <h2>
                {editingId !== null ? 'Edit Product' : 'Add Product'}
              </h2>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Product Name *</label>
              <input
                name="productName"
                value={form.productName}
                onChange={handleChange}
                required
              />

              <label>Category *</label>
              <select
                name="categoryID"
                value={form.categoryID}
                onChange={handleChange}
                required
              >
                <option value="">Select Category</option>

                {categories.map((category) => {
                  const id =
                    category.categoryID ??
                    category.categoryId ??
                    category.id

                  return (
                    <option key={id} value={id}>
                      {category.categoryName}
                    </option>
                  )
                })}
              </select>

              <label>Barcode</label>
              <input
                name="barcode"
                value={form.barcode}
                onChange={handleChange}
              />

              <label>Purchase Price</label>
              <input
                type="number"
                min="0"
                step="0.01"
                name="purchasePrice"
                value={form.purchasePrice}
                onChange={handleChange}
              />

              <label>Selling Price</label>
              <input
                type="number"
                min="0"
                step="0.01"
                name="sellingPrice"
                value={form.sellingPrice}
                onChange={handleChange}
              />

              <label>Unit *</label>
              <input
                name="unit"
                placeholder="e.g. kg, piece, packet"
                value={form.unit}
                onChange={handleChange}
                required
              />

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>

                <button type="submit">
                  {editingId !== null
                    ? 'Update Product'
                    : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Products