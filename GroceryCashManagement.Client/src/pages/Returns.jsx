import { useEffect, useMemo, useState } from 'react'
import {
  RotateCcw,
  Search,
  RefreshCw,
  Banknote,
  CalendarDays,
  Plus,
  X,
  Eye
} from 'lucide-react'
import api from '../services/api'

const initialItem = {
  saleItemID: '',
  quantity: '',
  returnCondition: ''
}

function Returns() {
  const [returns, setReturns] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saleID, setSaleID] = useState('')
  const [refundMethod, setRefundMethod] = useState('')
  const [items, setItems] = useState([{ ...initialItem }])
  const [selectedReturn, setSelectedReturn] = useState(null)

  const loadReturns = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/Return')
      const data =
        response.data?.data ??
        response.data?.result ??
        response.data

      setReturns(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.title ||
        'Unable to load return records.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadReturns()
  }, [])

  const filteredReturns = useMemo(() => {
    const term = search.trim().toLowerCase()

    if (!term) return returns

    return returns.filter(item =>
      String(item.returnID ?? '').toLowerCase().includes(term) ||
      String(item.saleID ?? '').toLowerCase().includes(term)
    )
  }, [returns, search])

  const totalRefund = returns.reduce(
    (total, item) => total + Number(item.refundAmount || 0),
    0
  )

  const formatDate = (date) => {
    if (!date) return '—'

    const parsedDate = new Date(date)

    return Number.isNaN(parsedDate.getTime())
      ? '—'
      : parsedDate.toLocaleDateString()
  }

  const openForm = () => {
    setSaleID('')
    setRefundMethod('')
    setItems([{ ...initialItem }])
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setSaleID('')
    setRefundMethod('')
    setItems([{ ...initialItem }])
  }

  const updateItem = (index, field, value) => {
    setItems(previous =>
      previous.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [field]: value }
          : item
      )
    )
  }

  const addItem = () => {
    setItems(previous => [...previous, { ...initialItem }])
  }

  const removeItem = (index) => {
    setItems(previous =>
      previous.filter((_, itemIndex) => itemIndex !== index)
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!saleID || !refundMethod.trim()) {
      setError('Please enter the Sale ID and refund method.')
      return
    }

    const validItems = items.every(item =>
      item.saleItemID &&
      Number(item.quantity) > 0 &&
      item.returnCondition.trim()
    )

    if (!validItems) {
      setError('Please complete all returned item details.')
      return
    }

    const requestData = {
      saleID: Number(saleID),
      refundMethod: refundMethod.trim(),
      items: items.map(item => ({
        saleItemID: Number(item.saleItemID),
        quantity: Number(item.quantity),
        returnCondition: item.returnCondition.trim()
      }))
    }

    setSaving(true)

    try {
      await api.post('/Return', requestData)

      closeForm()
      setSuccess('Return processed successfully.')
      await loadReturns()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.title ||
        'Unable to process return. Please check the details.'
      )
    } finally {
      setSaving(false)
    }
  }

  const viewReturn = async (returnID) => {
    setError('')

    try {
      const response = await api.get(`/Return/${returnID}`)
      setSelectedReturn(
        response.data?.data ??
        response.data?.result ??
        response.data
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load return details.'
      )
    }
  }

  return (
    <div className="returns-page">
      <div className="returns-header">
        <div>
          <h1>Returns Management</h1>
          <p>View and manage product return transactions</p>
        </div>

        <div className="returns-header-actions">
          <button
            className="returns-refresh"
            onClick={loadReturns}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            className="returns-add"
            onClick={openForm}
          >
            <Plus size={17} />
            Process Return
          </button>
        </div>
      </div>

      {error && <div className="returns-alert">{error}</div>}
      {success && <div className="returns-success">{success}</div>}

      <div className="returns-stats">
        <div className="returns-stat-card">
          <div className="returns-stat-icon">
            <RotateCcw size={22} />
          </div>
          <div>
            <span>Total Returns</span>
            <strong>{returns.length}</strong>
          </div>
        </div>

        <div className="returns-stat-card">
          <div className="returns-stat-icon refund-icon">
            <Banknote size={22} />
          </div>
          <div>
            <span>Total Refund Amount</span>
            <strong>
              Rs. {totalRefund.toLocaleString('en-PK', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </strong>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="returns-form-card">
          <div className="returns-form-header">
            <div>
              <h3>Process New Return</h3>
              <p>Enter the sale and returned item information</p>
            </div>

            <button
              className="returns-close"
              type="button"
              onClick={closeForm}
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="returns-form-grid">
              <div className="returns-field">
                <label>Sale ID</label>
                <input
                  type="number"
                  min="1"
                  value={saleID}
                  onChange={e => setSaleID(e.target.value)}
                  placeholder="Enter sale ID"
                  required
                />
              </div>

              <div className="returns-field">
                <label>Refund Method</label>
                <input
                  type="text"
                  value={refundMethod}
                  onChange={e => setRefundMethod(e.target.value)}
                  placeholder="Enter refund method"
                  required
                />
              </div>
            </div>

            <div className="returns-items-heading">
              <h4>Returned Items</h4>
              <button
                type="button"
                className="returns-add-item"
                onClick={addItem}
              >
                <Plus size={15} />
                Add Item
              </button>
            </div>

            {items.map((item, index) => (
              <div className="returns-item-row" key={index}>
                <div className="returns-field">
                  <label>Sale Item ID</label>
                  <input
                    type="number"
                    min="1"
                    value={item.saleItemID}
                    onChange={e =>
                      updateItem(index, 'saleItemID', e.target.value)
                    }
                    placeholder="Sale item ID"
                    required
                  />
                </div>

                <div className="returns-field">
                  <label>Quantity</label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={item.quantity}
                    onChange={e =>
                      updateItem(index, 'quantity', e.target.value)
                    }
                    placeholder="Quantity"
                    required
                  />
                </div>

                <div className="returns-field">
                  <label>Return Condition</label>
                  <input
                    type="text"
                    value={item.returnCondition}
                    onChange={e =>
                      updateItem(index, 'returnCondition', e.target.value)
                    }
                    placeholder="Enter condition"
                    required
                  />
                </div>

                {items.length > 1 && (
                  <button
                    type="button"
                    className="returns-remove-item"
                    onClick={() => removeItem(index)}
                  >
                    <X size={17} />
                  </button>
                )}
              </div>
            ))}

            <div className="returns-form-actions">
              <button
                type="button"
                className="returns-cancel"
                onClick={closeForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="returns-submit"
                disabled={saving}
              >
                {saving ? 'Processing...' : 'Submit Return'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="returns-content">
        <div className="returns-toolbar">
          <div>
            <h3>Return History</h3>
            <p>Previously recorded return transactions</p>
          </div>

          <div className="returns-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search by Return ID or Sale ID..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="returns-empty">Loading returns...</div>
        ) : (
          <div className="returns-table-wrapper">
            <table className="returns-table">
              <thead>
                <tr>
                  <th>Return ID</th>
                  <th>Sale ID</th>
                  <th>Return Date</th>
                  <th>Refund Amount</th>
                  <th>Refund Method</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredReturns.length > 0 ? (
                  filteredReturns.map(item => (
                    <tr key={item.returnID}>
                      <td><strong>#{item.returnID}</strong></td>
                      <td>#{item.saleID}</td>
                      <td>
                        <span className="returns-date">
                          <CalendarDays size={15} />
                          {formatDate(item.returnDate)}
                        </span>
                      </td>
                      <td className="returns-amount">
                        Rs. {Number(item.refundAmount || 0).toLocaleString('en-PK', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2
                        })}
                      </td>
                      <td>{item.refundMethod || '—'}</td>
                      <td>
                        <button
                          className="returns-view"
                          onClick={() => viewReturn(item.returnID)}
                        >
                          <Eye size={15} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="returns-no-data">
                      {search
                        ? 'No matching returns found.'
                        : 'No return records available.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="returns-footer">
          Showing {filteredReturns.length} of {returns.length} return records
        </div>
      </div>

      {selectedReturn && (
        <div className="returns-modal-overlay">
          <div className="returns-modal">
            <div className="returns-form-header">
              <div>
                <h3>Return Details</h3>
                <p>Return #{selectedReturn.returnID}</p>
              </div>

              <button
                className="returns-close"
                onClick={() => setSelectedReturn(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="returns-detail-grid">
              <p><strong>Sale ID:</strong> #{selectedReturn.saleID}</p>
              <p><strong>User ID:</strong> {selectedReturn.userID ?? '—'}</p>
              <p><strong>Date:</strong> {formatDate(selectedReturn.returnDate)}</p>
              <p><strong>Refund Method:</strong> {selectedReturn.refundMethod || '—'}</p>
              <p>
                <strong>Refund Amount:</strong> Rs. {Number(selectedReturn.refundAmount || 0).toFixed(2)}
              </p>
            </div>

            <h4>Returned Items</h4>

            <div className="returns-table-wrapper">
              <table className="returns-table">
                <thead>
                  <tr>
                    <th>Sale Item ID</th>
                    <th>Product ID</th>
                    <th>Quantity</th>
                    <th>Refund</th>
                    <th>Condition</th>
                  </tr>
                </thead>
                <tbody>
                  {(selectedReturn.items || []).map((item, index) => (
                    <tr key={item.returnItemID || index}>
                      <td>{item.saleItemID}</td>
                      <td>{item.productID ?? '—'}</td>
                      <td>{item.quantity}</td>
                      <td>Rs. {Number(item.refundAmount || 0).toFixed(2)}</td>
                      <td>{item.returnCondition}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Returns

const styles = `
.returns-page {
  padding: 4px 2px 25px;
  color: #26352d;
}
.returns-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 22px;
}
.returns-header h1 {
  margin: 0 0 6px;
  font-size: 25px;
  font-weight: 700;
}
.returns-header p {
  margin: 0;
  color: #78847d;
  font-size: 14px;
}
.returns-header-actions {
  display: flex;
  gap: 10px;
}
.returns-refresh, .returns-add, .returns-submit,
.returns-cancel, .returns-add-item, .returns-view {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 14px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
}
.returns-refresh {
  border: 1px solid #dce5de;
  background: white;
  color: #315b43;
}
.returns-add, .returns-submit {
  border: none;
  background: #198754;
  color: white;
}
.returns-refresh:disabled, .returns-submit:disabled {
  opacity: .6;
  cursor: not-allowed;
}
.returns-alert, .returns-success {
  padding: 12px 15px;
  margin-bottom: 16px;
  border-radius: 8px;
  font-size: 14px;
}
.returns-alert {
  background: #fff0ef;
  color: #a83d35;
}
.returns-success {
  background: #e9f7ef;
  color: #198754;
}
.returns-stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 22px;
}
.returns-stat-card {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 20px;
  background: white;
  border: 1px solid #e5ebe6;
  border-radius: 11px;
}
.returns-stat-icon {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  flex-shrink: 0;
  border-radius: 10px;
  background: #eaf3ec;
  color: #326747;
}
.returns-stat-icon.refund-icon {
  background: #fff0e8;
  color: #b86636;
}
.returns-stat-card div:last-child {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.returns-stat-card span {
  color: #78847d;
  font-size: 13px;
}
.returns-stat-card strong {
  font-size: 21px;
}
.returns-content, .returns-form-card {
  background: white;
  border: 1px solid #e5ebe6;
  border-radius: 12px;
  overflow: hidden;
}
.returns-form-card {
  padding: 22px;
  margin-bottom: 22px;
}
.returns-form-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}
.returns-form-header h3 {
  margin: 0 0 5px;
  font-size: 18px;
}
.returns-form-header p {
  margin: 0;
  color: #78847d;
  font-size: 13px;
}
.returns-close {
  border: none;
  background: transparent;
  color: #64736a;
  cursor: pointer;
}
.returns-form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}
.returns-field {
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
}
.returns-field label {
  color: #46564b;
  font-size: 13px;
  font-weight: 600;
}
.returns-field input {
  width: 100%;
  box-sizing: border-box;
  padding: 11px 12px;
  border: 1px solid #dce5de;
  border-radius: 7px;
  outline: none;
  color: #26352d;
  font: inherit;
  font-size: 13px;
}
.returns-field input:focus {
  border-color: #198754;
}
.returns-items-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 25px 0 15px;
}
.returns-items-heading h4 {
  margin: 0;
}
.returns-add-item {
  padding: 8px 11px;
  border: 1px solid #dce5de;
  background: #f5faf6;
  color: #315b43;
  font-size: 12px;
}
.returns-item-row {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr auto;
  align-items: end;
  gap: 14px;
  padding: 15px;
  margin-bottom: 12px;
  background: #f8faf8;
  border: 1px solid #e5ebe6;
  border-radius: 9px;
}
.returns-remove-item {
  width: 36px;
  height: 38px;
  border: none;
  border-radius: 7px;
  background: #fff0ef;
  color: #b83d35;
  cursor: pointer;
}
.returns-form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 22px;
}
.returns-cancel {
  border: 1px solid #dce5de;
  background: white;
  color: #46564b;
}
.returns-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  padding: 20px;
  border-bottom: 1px solid #edf0ed;
}
.returns-toolbar h3 {
  margin: 0 0 5px;
  font-size: 17px;
}
.returns-toolbar p {
  margin: 0;
  color: #78847d;
  font-size: 12px;
}
.returns-search {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 290px;
  padding: 10px 12px;
  border: 1px solid #dce5de;
  border-radius: 8px;
  color: #78847d;
  background: white;
}
.returns-search input {
  width: 100%;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  color: #26352d;
  font: inherit;
  font-size: 13px;
}
.returns-table-wrapper {
  width: 100%;
  overflow-x: auto;
}
.returns-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  white-space: nowrap;
}
.returns-table th {
  padding: 14px 18px;
  background: #f7f9f7;
  color: #64736a;
  font-size: 12px;
  font-weight: 600;
}
.returns-table td {
  padding: 16px 18px;
  border-bottom: 1px solid #edf0ed;
  font-size: 13px;
}
.returns-table tbody tr:last-child td {
  border-bottom: none;
}
.returns-table td strong {
  color: #315b43;
}
.returns-date {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: #64736a;
}
.returns-amount {
  font-weight: 600;
  color: #315b43;
}
.returns-no-data, .returns-empty {
  padding: 35px !important;
  text-align: center;
  color: #78847d;
}
.returns-footer {
  padding: 13px 18px;
  border-top: 1px solid #edf0ed;
  color: #78847d;
  font-size: 12px;
}
.returns-view {
  padding: 7px 10px;
  border: none;
  background: #eaf3ec;
  color: #326747;
  font-size: 12px;
}
.returns-modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(0, 0, 0, .45);
}
.returns-modal {
  width: min(750px, 100%);
  max-height: 85vh;
  overflow-y: auto;
  padding: 24px;
  border-radius: 12px;
  background: white;
}
.returns-detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 20px;
  margin-bottom: 20px;
}
.returns-detail-grid p {
  margin: 5px 0;
  font-size: 13px;
}
@media (max-width: 700px) {
  .returns-stats, .returns-form-grid {
    grid-template-columns: 1fr;
  }
  .returns-toolbar {
    align-items: stretch;
    flex-direction: column;
  }
  .returns-search {
    width: 100%;
    box-sizing: border-box;
  }
  .returns-item-row {
    grid-template-columns: 1fr 1fr;
  }
}
@media (max-width: 500px) {
  .returns-header {
    align-items: flex-start;
    flex-direction: column;
  }
  .returns-header-actions {
    width: 100%;
  }
  .returns-header-actions button {
    flex: 1;
  }
  .returns-detail-grid {
    grid-template-columns: 1fr;
  }
}
`

if (typeof document !== 'undefined' && !document.getElementById('returns-styles')) {
  const style = document.createElement('style')
  style.id = 'returns-styles'
  style.textContent = styles
  document.head.appendChild(style)
}