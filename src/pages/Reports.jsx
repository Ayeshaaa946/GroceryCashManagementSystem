import { useEffect, useMemo, useState } from 'react'
import {
  ChartNoAxesCombined,
  TrendingUp,
  TrendingDown,
  ShoppingCart,
  Wallet,
  Package,
  Receipt,
  RotateCcw,
  RefreshCw,
  Search,
  Banknote
} from 'lucide-react'
import api from '../services/api'

const reportTabs = [
  { name: 'Sales', icon: ShoppingCart },
  { name: 'Purchases', icon: Receipt },
  { name: 'Inventory', icon: Package },
  { name: 'Expenses', icon: Wallet },
  { name: 'Returns', icon: RotateCcw }
]

function getData(response) {
  return response.data?.data ?? response.data?.result ?? response.data
}

function Reports() {
  const [activeTab, setActiveTab] = useState('Sales')
  const [search, setSearch] = useState('')
  const [sales, setSales] = useState([])
  const [purchases, setPurchases] = useState([])
  const [inventory, setInventory] = useState([])
  const [products, setProducts] = useState([])
  const [expenses, setExpenses] = useState([])
  const [returns, setReturns] = useState([])
  const [profit, setProfit] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadReports = async () => {
    setLoading(true)
    setError('')

    const requests = await Promise.allSettled([
      api.get('/Sale'),
      api.get('/Purchase'),
      api.get('/Inventory'),
      api.get('/Product'),
      api.get('/Reports/expenses'),
      api.get('/Reports/returns'),
      api.get('/Reports/profit')
    ])

    const setters = [
      setSales,
      setPurchases,
      setInventory,
      setProducts,
      setExpenses,
      setReturns
    ]

    requests.slice(0, 6).forEach((result, index) => {
      if (result.status === 'fulfilled') {
        const data = getData(result.value)
        setters[index](Array.isArray(data) ? data : [])
      }
    })

    if (requests[6].status === 'fulfilled') {
      setProfit(getData(requests[6].value))
    }

    const failed = requests.filter((result) => result.status === 'rejected')

    if (failed.length === requests.length) {
      setError('Unable to load reports. Please check your backend connection.')
    } else if (failed.length > 0) {
      setError('Some report data could not be loaded. Available reports are still shown.')
    }

    setLoading(false)
  }

  useEffect(() => {
    loadReports()
  }, [])

  const productMap = useMemo(() => {
    return Object.fromEntries(
      products.map((product) => [
        product.productID,
        product.productName
      ])
    )
  }, [products])

  const filteredData = useMemo(() => {
    const term = search.trim().toLowerCase()

    let data = []

    if (activeTab === 'Sales') data = sales
    if (activeTab === 'Purchases') data = purchases
    if (activeTab === 'Inventory') data = inventory
    if (activeTab === 'Expenses') data = expenses
    if (activeTab === 'Returns') data = returns

    if (!term) return data

    return data.filter((item) =>
      Object.values(item).some((value) =>
        String(value ?? '').toLowerCase().includes(term)
      )
    )
  }, [activeTab, sales, purchases, inventory, expenses, returns, search])

  const formatMoney = (value) =>
    `Rs. ${Number(value || 0).toLocaleString('en-PK', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`

  const formatDate = (value) => {
    if (!value) return '—'
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString()
  }

  const getColumns = () => {
    if (activeTab === 'Sales') {
      return [
        { label: 'Sale ID', value: (item) => `#${item.saleID}` },
        { label: 'Sale Date', value: (item) => formatDate(item.saleDate) },
        { label: 'Items', value: (item) => item.items?.length ?? 0 },
        { label: 'Total Amount', value: (item) => formatMoney(item.totalAmount) },
        { label: 'Status', value: (item) => item.status || '—' }
      ]
    }

    if (activeTab === 'Purchases') {
      return [
        { label: 'Purchase ID', value: (item) => `#${item.purchaseID}` },
        { label: 'Supplier ID', value: (item) => item.supplierID ?? '—' },
        { label: 'Purchase Date', value: (item) => formatDate(item.purchaseDate) },
        { label: 'Items', value: (item) => item.items?.length ?? 0 },
        { label: 'Total Amount', value: (item) => formatMoney(item.totalAmount) },
        { label: 'Status', value: (item) => item.status || '—' }
      ]
    }

    if (activeTab === 'Inventory') {
      return [
        {
          label: 'Product',
          value: (item) => item.product?.productName ||
            productMap[item.productID] ||
            `Product #${item.productID}`
        },
        { label: 'Product ID', value: (item) => item.productID },
        { label: 'Quantity', value: (item) => item.quantity },
        { label: 'Reorder Level', value: (item) => item.reorderLevel },
        {
          label: 'Stock Status',
          value: (item) => Number(item.quantity) <= Number(item.reorderLevel)
            ? 'Low Stock'
            : 'Available'
        }
      ]
    }

    if (activeTab === 'Expenses') {
      return [
        { label: 'Expense ID', value: (item) => `#${item.expenseID}` },
        { label: 'Description', value: (item) => item.description },
        { label: 'Session ID', value: (item) => item.sessionID ? `#${item.sessionID}` : '—' },
        { label: 'Expense Date', value: (item) => formatDate(item.expenseDate) },
        { label: 'Amount', value: (item) => formatMoney(item.amount) }
      ]
    }

    return [
      { label: 'Return ID', value: (item) => `#${item.returnID}` },
      { label: 'Sale ID', value: (item) => `#${item.saleID}` },
      { label: 'Return Date', value: (item) => formatDate(item.returnDate) },
      { label: 'Refund Amount', value: (item) => formatMoney(item.refundAmount) }
    ]
  }

  const columns = getColumns()

  const currentCount = filteredData.length

  return (
    <div className="reports-page">
      <div className="reports-header">
        <div>
          <h1>Reports & Analytics</h1>
          <p>Monitor sales, purchases, inventory and business performance</p>
        </div>

        <button
          className="reports-refresh"
          onClick={loadReports}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {error && <div className="reports-alert">{error}</div>}

      <div className="reports-section-heading">
        <ChartNoAxesCombined size={20} />
        <h3>Financial Overview</h3>
      </div>

      <div className="reports-financial-grid">
        <div className="reports-financial-card">
          <div className="reports-card-icon sales-icon">
            <ShoppingCart size={21} />
          </div>
          <span>Total Sales</span>
          <strong>{formatMoney(profit?.totalSales)}</strong>
        </div>

        <div className="reports-financial-card">
          <div className="reports-card-icon refund-icon">
            <RotateCcw size={21} />
          </div>
          <span>Total Refunds</span>
          <strong>{formatMoney(profit?.totalRefunds)}</strong>
        </div>

        <div className="reports-financial-card">
          <div className="reports-card-icon net-icon">
            <Banknote size={21} />
          </div>
          <span>Net Sales</span>
          <strong>{formatMoney(profit?.netSales)}</strong>
        </div>

        <div className="reports-financial-card">
          <div className="reports-card-icon cost-icon">
            <Package size={21} />
          </div>
          <span>Estimated Cost</span>
          <strong>{formatMoney(profit?.estimatedCost)}</strong>
        </div>
      </div>

      <div className="reports-profit-card">
        <div className="reports-profit-heading">
          <div>
            <h3>Profit & Loss Summary</h3>
            <p>Financial figures provided by your backend</p>
          </div>
          <TrendingUp size={24} />
        </div>

        <div className="reports-profit-grid">
          <div>
            <span>Estimated Profit</span>
            <strong>{formatMoney(profit?.estimatedProfit)}</strong>
          </div>

          <div>
            <span>Total Expenses</span>
            <strong>{formatMoney(profit?.totalExpenses)}</strong>
          </div>

          <div className="reports-final-profit">
            <span>Profit After Expenses</span>
            <strong className={
              Number(profit?.estimatedProfitAfterExpenses) < 0
                ? 'negative-profit'
                : 'positive-profit'
            }>
              {formatMoney(profit?.estimatedProfitAfterExpenses)}
              {Number(profit?.estimatedProfitAfterExpenses) < 0
                ? <TrendingDown size={17} />
                : <TrendingUp size={17} />}
            </strong>
          </div>
        </div>
      </div>

      <div className="reports-content">
        <div className="reports-section-heading">
          <Receipt size={20} />
          <h3>Detailed Reports</h3>
        </div>

        <div className="reports-tabs">
          {reportTabs.map((tab) => {
            const Icon = tab.icon

            return (
              <button
                key={tab.name}
                className={`reports-tab ${activeTab === tab.name ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab(tab.name)
                  setSearch('')
                }}
              >
                <Icon size={16} />
                {tab.name}
              </button>
            )
          })}
        </div>

        <div className="reports-toolbar">
          <div>
            <h3>{activeTab} Report</h3>
            <p>{currentCount} records found</p>
          </div>

          <div className="reports-search">
            <Search size={17} />
            <input
              type="text"
              placeholder={`Search ${activeTab.toLowerCase()}...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="reports-empty">Loading reports...</div>
        ) : (
          <div className="reports-table-wrapper">
            <table className="reports-table">
              <thead>
                <tr>
                  {columns.map((column) => (
                    <th key={column.label}>{column.label}</th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filteredData.length > 0 ? (
                  filteredData.map((item, index) => (
                    <tr key={item.saleID ?? item.purchaseID ?? item.inventoryID ?? item.expenseID ?? item.returnID ?? index}>
                      {columns.map((column) => (
                        <td key={column.label}>
                          {column.value(item)}
                        </td>
                      ))}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={columns.length} className="reports-no-data">
                      No {activeTab.toLowerCase()} records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="reports-footer">
          Showing {currentCount} {activeTab.toLowerCase()} records
        </div>
      </div>
    </div>
  )
}

export default Reports

const styles = `
.reports-page {
  padding: 4px 2px 25px;
  color: #26352d;
}
.reports-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 22px;
}
.reports-header h1 {
  margin: 0 0 6px;
  font-size: 25px;
  font-weight: 700;
}
.reports-header p {
  margin: 0;
  color: #78847d;
  font-size: 14px;
}
.reports-refresh {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  border: 1px solid #dce5de;
  border-radius: 8px;
  background: white;
  color: #315b43;
  cursor: pointer;
}
.reports-refresh:disabled {
  opacity: .6;
  cursor: not-allowed;
}
.reports-alert {
  padding: 12px 15px;
  margin-bottom: 16px;
  border-radius: 8px;
  background: #fff5e9;
  color: #9a622d;
  font-size: 13px;
}
.reports-section-heading {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 22px 0 14px;
  color: #326747;
}
.reports-section-heading h3 {
  margin: 0;
  color: #26352d;
  font-size: 17px;
}
.reports-financial-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}
.reports-financial-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 9px;
  padding: 18px;
  background: white;
  border: 1px solid #e5ebe6;
  border-radius: 11px;
}
.reports-card-icon {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 9px;
  background: #eaf3ec;
  color: #326747;
}
.reports-card-icon.refund-icon {
  background: #fff0e8;
  color: #b86636;
}
.reports-card-icon.net-icon {
  background: #eaf0fa;
  color: #456a9c;
}
.reports-card-icon.cost-icon {
  background: #f1eef9;
  color: #7761a0;
}
.reports-financial-card span {
  color: #78847d;
  font-size: 12px;
}
.reports-financial-card strong {
  font-size: 19px;
  overflow-wrap: anywhere;
}
.reports-profit-card {
  margin-top: 18px;
  padding: 22px;
  background: white;
  border: 1px solid #e5ebe6;
  border-radius: 12px;
}
.reports-profit-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #326747;
}
.reports-profit-heading h3 {
  margin: 0 0 5px;
  color: #26352d;
  font-size: 17px;
}
.reports-profit-heading p {
  margin: 0;
  color: #78847d;
  font-size: 12px;
}
.reports-profit-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 15px;
  margin-top: 22px;
}
.reports-profit-grid > div {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 15px;
  border-radius: 9px;
  background: #f7f9f7;
}
.reports-profit-grid span {
  color: #78847d;
  font-size: 12px;
}
.reports-profit-grid strong {
  font-size: 19px;
  overflow-wrap: anywhere;
}
.reports-final-profit strong {
  display: flex;
  align-items: center;
  gap: 7px;
}
.negative-profit {
  color: #b84c42;
}
.positive-profit {
  color: #28733d;
}
.reports-content {
  margin-top: 22px;
  padding: 0;
  overflow: hidden;
  background: white;
  border: 1px solid #e5ebe6;
  border-radius: 12px;
}
.reports-content > .reports-section-heading {
  padding: 20px 20px 0;
  margin-top: 0;
}
.reports-tabs {
  display: flex;
  gap: 7px;
  padding: 0 20px 16px;
  overflow-x: auto;
  border-bottom: 1px solid #edf0ed;
}
.reports-tab {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 9px 13px;
  border: 1px solid #e5ebe6;
  border-radius: 7px;
  background: white;
  color: #64736a;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
}
.reports-tab.active {
  background: #326747;
  border-color: #326747;
  color: white;
}
.reports-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  padding: 18px 20px;
}
.reports-toolbar h3 {
  margin: 0 0 5px;
  font-size: 16px;
}
.reports-toolbar p {
  margin: 0;
  color: #78847d;
  font-size: 12px;
}
.reports-search {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 250px;
  padding: 10px 12px;
  border: 1px solid #dce5de;
  border-radius: 8px;
  color: #78847d;
}
.reports-search input {
  width: 100%;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  color: #26352d;
  font: inherit;
  font-size: 13px;
}
.reports-search input::placeholder {
  color: #929b95;
}
.reports-table-wrapper {
  width: 100%;
  overflow-x: auto;
}
.reports-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  white-space: nowrap;
}
.reports-table th {
  padding: 14px 17px;
  background: #f7f9f7;
  color: #64736a;
  font-size: 12px;
  font-weight: 600;
}
.reports-table td {
  padding: 15px 17px;
  border-bottom: 1px solid #edf0ed;
  font-size: 13px;
}
.reports-table tbody tr:last-child td {
  border-bottom: none;
}
.reports-table td:first-child {
  color: #315b43;
  font-weight: 600;
}
.reports-no-data, .reports-empty {
  padding: 35px !important;
  text-align: center;
  color: #78847d;
}
.reports-footer {
  padding: 13px 18px;
  border-top: 1px solid #edf0ed;
  color: #78847d;
  font-size: 12px;
}
@media (max-width: 900px) {
  .reports-financial-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 650px) {
  .reports-profit-grid {
    grid-template-columns: 1fr;
  }
  .reports-toolbar {
    align-items: stretch;
    flex-direction: column;
  }
  .reports-search {
    box-sizing: border-box;
    width: 100%;
  }
}
@media (max-width: 500px) {
  .reports-header h1 {
    font-size: 21px;
  }
}
`

if (typeof document !== 'undefined' && !document.getElementById('reports-styles')) {
  const style = document.createElement('style')
  style.id = 'reports-styles'
  style.textContent = styles
  document.head.appendChild(style)
}