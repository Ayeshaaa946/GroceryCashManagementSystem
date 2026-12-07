import { useEffect, useMemo, useState } from 'react'
import { ShoppingCart, Plus, Minus, Trash2, RefreshCw, Search, CreditCard, Banknote } from 'lucide-react'
import api from '../services/api'

const USER_ID = 1
const SESSION_ID = null

function getList(response) {
  const data = response?.data ?? response

  if (Array.isArray(data)) return data
  if (Array.isArray(data?.$values)) return data.$values
  if (Array.isArray(data?.data)) return data.data
  if (Array.isArray(data?.items)) return data.items

  return []
}

function getError(error) {
  return error?.response?.data?.message ||
    error?.response?.data?.title ||
    error?.message ||
    'Something went wrong.'
}

function formatAmount(value) {
  return Number(value || 0).toLocaleString('en-PK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

export default function Sales() {
  const [products, setProducts] = useState([])
  const [sales, setSales] = useState([])
  const [cart, setCart] = useState([])
  const [search, setSearch] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('Cash')
  const [amountReceived, setAmountReceived] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadData = async () => {
    setLoading(true)
    setError('')

    try {
      const [productResponse, salesResponse] = await Promise.all([
        api.get('/Product'),
        api.get('/Sale')
      ])

      setProducts(getList(productResponse))
      setSales(getList(salesResponse))
    } catch (err) {
      setError(getError(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const filteredProducts = useMemo(() => {
    return products.filter(product =>
      (product.productName || '')
        .toLowerCase()
        .includes(search.toLowerCase())
    )
  }, [products, search])

  const total = cart.reduce(
    (sum, item) => sum + item.quantity * item.sellingPrice,
    0
  )

  const received = Number(amountReceived || 0)
  const change = paymentMethod === 'Cash'
    ? Math.max(0, received - total)
    : 0

  const addToCart = product => {
    setError('')
    setMessage('')

    const productID = product.productID
    const price = Number(product.sellingPrice || 0)

    if (!productID || price <= 0) {
      setError('This product has an invalid ID or selling price.')
      return
    }

    setCart(current => {
      const existing = current.find(item => item.productID === productID)

      if (existing) {
        return current.map(item =>
          item.productID === productID
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }

      return [
        ...current,
        {
          productID,
          productName: product.productName,
          sellingPrice: price,
          unit: product.unit || '',
          quantity: 1
        }
      ]
    })
  }

  const updateQuantity = (productID, quantity) => {
    const value = Number(quantity)

    if (!Number.isFinite(value) || value <= 0) return

    setCart(current =>
      current.map(item =>
        item.productID === productID
          ? { ...item, quantity: value }
          : item
      )
    )
  }

  const removeItem = productID => {
    setCart(current =>
      current.filter(item => item.productID !== productID)
    )
  }

  const completeSale = async () => {
    setError('')
    setMessage('')

    if (cart.length === 0) {
      setError('Please add at least one product to the cart.')
      return
    }

    if (paymentMethod === 'Cash' && received < total) {
      setError('Amount received must be equal to or greater than the total.')
      return
    }

    setSubmitting(true)

    let createdSaleID = null

    try {
      const saleResponse = await api.post('/Sale', {
        userID: USER_ID,
        sessionID: SESSION_ID,
        items: cart.map(item => ({
          productID: item.productID,
          quantity: Number(item.quantity)
        }))
      })

      const saleData = saleResponse.data
      createdSaleID =
        saleData?.saleID ??
        saleData?.SaleID ??
        saleData?.id

      if (!createdSaleID) {
        const refreshed = await api.get('/Sale')
        const latestSales = getList(refreshed)
        setSales(latestSales)

        setCart([])
        setAmountReceived('')
        setMessage(
          'Sale submitted. Please check the sales history to confirm its ID before recording payment.'
        )
        return
      }

      await api.post('/Payment', {
        saleID: createdSaleID,
        paymentMethod,
        amount: Number(total.toFixed(2)),
        sessionID: SESSION_ID,
        amountReceived: paymentMethod === 'Cash'
          ? Number(received.toFixed(2))
          : null
      })

      setCart([])
      setAmountReceived('')
      setMessage('Sale and payment completed successfully.')
      await loadData()
    } catch (err) {
      if (createdSaleID) {
        setError(
          `Sale #${createdSaleID} was created, but payment could not be recorded. Please check the payment records before trying again. ${getError(err)}`
        )
        try {
          const refreshed = await api.get('/Sale')
          setSales(getList(refreshed))
        } catch {
          // Keep the original error visible.
        }
      } else {
        setError(getError(err))
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="sales-page">
      <style>{`
        .sales-page {
          color: #26352e;
          width: 100%;
        }
        .sales-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 22px;
        }
        .sales-header h2 {
          margin: 0;
          font-size: 25px;
          color: #174b35;
        }
        .sales-header p {
          margin: 5px 0 0;
          color: #718078;
          font-size: 13px;
        }
        .sales-refresh {
          display: flex;
          align-items: center;
          gap: 7px;
          border: 1px solid #d6e1da;
          background: white;
          color: #174b35;
          padding: 9px 13px;
          border-radius: 8px;
          cursor: pointer;
        }
        .sales-layout {
          display: grid;
          grid-template-columns: minmax(0, 1.15fr) minmax(300px, .85fr);
          gap: 18px;
          align-items: start;
        }
        .sales-card {
          background: #fff;
          border: 1px solid #e1e8e3;
          border-radius: 12px;
          padding: 18px;
          box-shadow: 0 3px 12px rgba(25, 60, 42, .04);
          min-width: 0;
        }
        .sales-card h3 {
          margin: 0 0 15px;
          color: #174b35;
          font-size: 17px;
        }
        .sales-search {
          position: relative;
          margin-bottom: 14px;
        }
        .sales-search svg {
          position: absolute;
          left: 12px;
          top: 12px;
          color: #829087;
        }
        .sales-search input,
        .sales-payment input {
          width: 100%;
          box-sizing: border-box;
          padding: 11px 12px 11px 38px;
          border: 1px solid #dce5df;
          border-radius: 8px;
          outline: none;
          background: #fbfcfb;
          color: #26352e;
        }
        .sales-search input:focus,
        .sales-payment input:focus {
          border-color: #397a57;
        }
        .sales-product-list {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(145px, 1fr));
          gap: 10px;
          max-height: 410px;
          overflow-y: auto;
        }
        .sales-product {
          border: 1px solid #e0e8e2;
          background: #f9fbf9;
          padding: 12px;
          border-radius: 9px;
          text-align: left;
          cursor: pointer;
          color: #26352e;
        }
        .sales-product:hover {
          border-color: #397a57;
          background: #f0f6f1;
        }
        .sales-product strong {
          display: block;
          margin-bottom: 7px;
          font-size: 13px;
        }
        .sales-product span {
          color: #c16a32;
          font-weight: 700;
          font-size: 13px;
        }
        .sales-product small {
          display: block;
          color: #77857c;
          margin-top: 5px;
        }
        .sales-cart-table,
        .sales-history-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12px;
        }
        .sales-cart-table th,
        .sales-cart-table td,
        .sales-history-table th,
        .sales-history-table td {
          padding: 10px 7px;
          border-bottom: 1px solid #edf0ed;
          text-align: left;
          vertical-align: middle;
        }
        .sales-cart-table th,
        .sales-history-table th {
          color: #718078;
          font-weight: 600;
          background: #f7f9f7;
        }
        .sales-quantity {
          width: 65px;
          padding: 6px;
          border: 1px solid #dce5df;
          border-radius: 6px;
          color: #26352e;
          background: white;
        }
        .sales-remove {
          border: 0;
          background: transparent;
          color: #bd5147;
          cursor: pointer;
        }
        .sales-total {
          display: flex;
          justify-content: space-between;
          padding: 15px 0;
          margin-top: 8px;
          border-top: 1px solid #e6ece7;
          font-weight: 700;
          color: #174b35;
          font-size: 18px;
        }
        .sales-payment {
          margin-top: 12px;
        }
        .sales-payment label {
          display: block;
          margin-bottom: 7px;
          font-size: 13px;
          font-weight: 600;
          color: #43564a;
        }
        .sales-payment input {
          padding-left: 12px;
        }
        .sales-methods {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 9px;
          margin: 12px 0;
        }
        .sales-method {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 7px;
          padding: 11px;
          border: 1px solid #dce5df;
          border-radius: 8px;
          background: white;
          color: #43564a;
          cursor: pointer;
        }
        .sales-method.active {
          border-color: #397a57;
          background: #edf5ef;
          color: #174b35;
          font-weight: 700;
        }
        .sales-change {
          display: flex;
          justify-content: space-between;
          margin-top: 10px;
          color: #64746a;
          font-size: 13px;
        }
        .sales-complete {
          width: 100%;
          border: 0;
          border-radius: 8px;
          padding: 12px;
          margin-top: 16px;
          color: white;
          background: #1d6041;
          font-weight: 700;
          cursor: pointer;
        }
        .sales-complete:hover {
          background: #174b35;
        }
        .sales-complete:disabled {
          opacity: .55;
          cursor: not-allowed;
        }
        .sales-alert {
          padding: 11px 13px;
          border-radius: 8px;
          margin-bottom: 14px;
          font-size: 13px;
        }
        .sales-alert.error {
          background: #fff0ed;
          color: #a33f35;
        }
        .sales-alert.success {
          background: #edf7ef;
          color: #28643e;
        }
        .sales-history {
          margin-top: 20px;
          overflow-x: auto;
        }
        .sales-status {
          display: inline-block;
          padding: 4px 8px;
          border-radius: 20px;
          background: #edf6ef;
          color: #28643e;
          font-size: 11px;
        }
        .sales-empty {
          text-align: center;
          color: #89958d;
          padding: 25px 8px;
          font-size: 13px;
        }
        @media (max-width: 850px) {
          .sales-layout {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="sales-header">
        <div>
          <h2>Sales</h2>
          <p>Create sales, process payments, and view transaction history.</p>
        </div>
        <button className="sales-refresh" onClick={loadData} disabled={loading}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {error && <div className="sales-alert error">{error}</div>}
      {message && <div className="sales-alert success">{message}</div>}

      <div className="sales-layout">
        <section className="sales-card">
          <h3>Available Products</h3>

          <div className="sales-search">
            <Search size={17} />
            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search products..."
            />
          </div>

          {loading ? (
            <div className="sales-empty">Loading products...</div>
          ) : filteredProducts.length === 0 ? (
            <div className="sales-empty">No products found.</div>
          ) : (
            <div className="sales-product-list">
              {filteredProducts.map(product => (
                <button
                  className="sales-product"
                  key={product.productID}
                  onClick={() => addToCart(product)}
                >
                  <strong>{product.productName}</strong>
                  <span>Rs. {formatAmount(product.sellingPrice)}</span>
                  <small>{product.unit || 'Unit'} · Click to add</small>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="sales-card">
          <h3><ShoppingCart size={17} style={{ verticalAlign: 'middle', marginRight: 7 }} /> Current Cart</h3>

          {cart.length === 0 ? (
            <div className="sales-empty">Your cart is empty. Select products to begin.</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="sales-cart-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Price</th>
                    <th>Qty</th>
                    <th>Total</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {cart.map(item => (
                    <tr key={item.productID}>
                      <td>{item.productName}</td>
                      <td>{formatAmount(item.sellingPrice)}</td>
                      <td>
                        <input
                          className="sales-quantity"
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={item.quantity}
                          onChange={event =>
                            updateQuantity(item.productID, event.target.value)
                          }
                        />
                      </td>
                      <td>{formatAmount(item.quantity * item.sellingPrice)}</td>
                      <td>
                        <button
                          className="sales-remove"
                          onClick={() => removeItem(item.productID)}
                          title="Remove product"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="sales-total">
            <span>Total Amount</span>
            <span>Rs. {formatAmount(total)}</span>
          </div>

          <div className="sales-payment">
            <label>Payment Method</label>
            <div className="sales-methods">
              <button
                className={`sales-method ${paymentMethod === 'Cash' ? 'active' : ''}`}
                onClick={() => setPaymentMethod('Cash')}
              >
                <Banknote size={17} /> Cash
              </button>
              <button
                className={`sales-method ${paymentMethod === 'Card' ? 'active' : ''}`}
                onClick={() => setPaymentMethod('Card')}
              >
                <CreditCard size={17} /> Card
              </button>
            </div>

            {paymentMethod === 'Cash' && (
              <>
                <label>Amount Received (Rs.)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={amountReceived}
                  onChange={event => setAmountReceived(event.target.value)}
                  placeholder="Enter amount received"
                />
                <div className="sales-change">
                  <span>Change</span>
                  <strong>Rs. {formatAmount(change)}</strong>
                </div>
              </>
            )}
          </div>

          <button
            className="sales-complete"
            onClick={completeSale}
            disabled={submitting || cart.length === 0}
          >
            {submitting ? 'Processing...' : 'Complete Sale'}
          </button>
        </section>
      </div>

      <section className="sales-card sales-history">
        <h3>Sales History</h3>

        {sales.length === 0 ? (
          <div className="sales-empty">No sales records found.</div>
        ) : (
          <table className="sales-history-table">
            <thead>
              <tr>
                <th>Sale ID</th>
                <th>Date</th>
                <th>Items</th>
                <th>Total Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {sales.map(sale => (
                <tr key={sale.saleID}>
                  <td>#{sale.saleID}</td>
                  <td>
                    {sale.saleDate
                      ? new Date(sale.saleDate).toLocaleString()
                      : '—'}
                  </td>
                  <td>{sale.items?.length ?? 0}</td>
                  <td>Rs. {formatAmount(sale.totalAmount)}</td>
                  <td><span className="sales-status">{sale.status || '—'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}