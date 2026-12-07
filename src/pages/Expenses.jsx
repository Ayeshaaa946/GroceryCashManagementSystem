import { useEffect, useMemo, useState } from 'react'
import {
  Wallet,
  Plus,
  Search,
  RefreshCw,
  Receipt,
  CalendarDays,
  Banknote
} from 'lucide-react'
import api from '../services/api'

const USER_ID = 1

function Expenses() {
  const [expenses, setExpenses] = useState([])
  const [session, setSession] = useState(null)
  const [search, setSearch] = useState('')
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const sessionID =
    session?.sessionID ??
    session?.SessionID ??
    session?.id ??
    session?.Id

  const getError = (err) =>
    err.response?.data?.message ||
    err.response?.data?.title ||
    (typeof err.response?.data === 'string' ? err.response.data : null) ||
    err.message ||
    'Something went wrong.'

  const loadExpenses = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/Reports/expenses')
      const data = response.data?.data ?? response.data?.result ?? response.data
      setExpenses(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(getError(err))
    } finally {
      setLoading(false)
    }
  }

  const loadSession = async () => {
    try {
      const response = await api.get(`/CashManagement/current/${USER_ID}`)
      const data = response.data?.data ?? response.data?.result ?? response.data

      if (
        data &&
        (data.sessionID || data.SessionID || data.id || data.Id)
      ) {
        setSession(data)
      } else {
        setSession(null)
      }
    } catch {
      setSession(null)
    }
  }

  const refreshPage = async () => {
    setMessage('')
    await Promise.all([loadExpenses(), loadSession()])
  }

  useEffect(() => {
    refreshPage()
  }, [])

  const filteredExpenses = useMemo(() => {
    const term = search.trim().toLowerCase()

    if (!term) return expenses

    return expenses.filter((item) =>
      String(item.expenseID).includes(term) ||
      String(item.description || '').toLowerCase().includes(term) ||
      String(item.sessionID ?? '').includes(term)
    )
  }, [expenses, search])

  const totalExpenses = expenses.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  )

  const formatDate = (date) => {
    if (!date) return '—'

    const parsedDate = new Date(date)

    return Number.isNaN(parsedDate.getTime())
      ? '—'
      : parsedDate.toLocaleString()
  }

  const addExpense = async (e) => {
    e.preventDefault()

    if (!sessionID) {
      setError('Please open a cash session in Cash Counter before adding an expense.')
      return
    }

    if (!description.trim() || amount === '' || Number(amount) <= 0) {
      setError('Enter a description and a valid expense amount.')
      return
    }

    setSaving(true)
    setError('')
    setMessage('')

    try {
      await api.post('/CashManagement/expense', {
        sessionID: Number(sessionID),
        userID: USER_ID,
        description: description.trim(),
        amount: Number(amount)
      })

      setDescription('')
      setAmount('')
      setMessage('Expense added successfully.')

      await loadExpenses()
    } catch (err) {
      setError(getError(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="expenses-page">
      <div className="expenses-header">
        <div>
          <h1>Expenses Management</h1>
          <p>Record and monitor your grocery business expenses</p>
        </div>

        <button
          className="expenses-refresh"
          onClick={refreshPage}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {error && <div className="expenses-alert expenses-error">{String(error)}</div>}
      {message && <div className="expenses-alert expenses-success">{message}</div>}

      <div className="expenses-stats">
        <div className="expenses-stat-card">
          <div className="expenses-stat-icon">
            <Receipt size={22} />
          </div>
          <div>
            <span>Total Expenses</span>
            <strong>{expenses.length}</strong>
          </div>
        </div>

        <div className="expenses-stat-card">
          <div className="expenses-stat-icon amount-icon">
            <Banknote size={22} />
          </div>
          <div>
            <span>Total Expense Amount</span>
            <strong>
              Rs. {totalExpenses.toLocaleString('en-PK', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </strong>
          </div>
        </div>
      </div>

      <div className="expenses-session">
        <div className="expenses-session-icon">
          <Wallet size={21} />
        </div>
        <div>
          <span>Cash Session</span>
          <strong>
            {sessionID ? `Active Session #${sessionID}` : 'No Active Session'}
          </strong>
          <small>
            {sessionID
              ? 'You can record a new expense.'
              : 'Open a session in Cash Counter to record new expenses.'}
          </small>
        </div>
      </div>

      <div className="expenses-main-grid">
        <form className="expenses-form" onSubmit={addExpense}>
          <div className="expenses-form-heading">
            <div className="expenses-form-icon">
              <Plus size={20} />
            </div>
            <div>
              <h3>Add New Expense</h3>
              <p>Enter the details of your business expense</p>
            </div>
          </div>

          <label>Expense Description</label>
          <input
            type="text"
            placeholder="e.g. Electricity bill, Shop supplies"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={200}
            required
          />

          <label>Expense Amount (Rs.)</label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Enter amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />

          <button
            className="expenses-submit"
            type="submit"
            disabled={saving || !sessionID}
          >
            <Plus size={17} />
            {saving ? 'Saving...' : 'Add Expense'}
          </button>

          {!sessionID && (
            <p className="expenses-hint">
              Open a cash session before adding an expense.
            </p>
          )}
        </form>

        <div className="expenses-info-card">
          <div className="expenses-form-heading">
            <div className="expenses-form-icon">
              <CalendarDays size={20} />
            </div>
            <div>
              <h3>Expense Records</h3>
              <p>Keep track of money spent by your business</p>
            </div>
          </div>

          <div className="expenses-info-line">
            <span>Recorded Expenses</span>
            <strong>{expenses.length}</strong>
          </div>
          <div className="expenses-info-line">
            <span>Total Amount</span>
            <strong>
              Rs. {totalExpenses.toLocaleString('en-PK')}
            </strong>
          </div>
          <div className="expenses-info-line">
            <span>Current Session</span>
            <strong>{sessionID ? `#${sessionID}` : 'Not open'}</strong>
          </div>
        </div>
      </div>

      <div className="expenses-content">
        <div className="expenses-toolbar">
          <div>
            <h3>Expense History</h3>
            <p>All previously recorded business expenses</p>
          </div>

          <div className="expenses-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search expenses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="expenses-empty">Loading expenses...</div>
        ) : (
          <div className="expenses-table-wrapper">
            <table className="expenses-table">
              <thead>
                <tr>
                  <th>Expense ID</th>
                  <th>Description</th>
                  <th>Session ID</th>
                  <th>Expense Date</th>
                  <th>Amount</th>
                </tr>
              </thead>

              <tbody>
                {filteredExpenses.length > 0 ? (
                  filteredExpenses.map((item) => (
                    <tr key={item.expenseID}>
                      <td><strong>#{item.expenseID}</strong></td>
                      <td>{item.description}</td>
                      <td>
                        {item.sessionID ? `#${item.sessionID}` : '—'}
                      </td>
                      <td>
                        <span className="expenses-date">
                          <CalendarDays size={15} />
                          {formatDate(item.expenseDate)}
                        </span>
                      </td>
                      <td className="expenses-amount">
                        Rs. {Number(item.amount || 0).toLocaleString('en-PK', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2
                        })}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="expenses-no-data">
                      {search
                        ? 'No matching expenses found.'
                        : 'No expense records available.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="expenses-footer">
          Showing {filteredExpenses.length} of {expenses.length} expense records
        </div>
      </div>
    </div>
  )
}

export default Expenses

const styles = `
.expenses-page {
  padding: 4px 2px 25px;
  color: #26352d;
}
.expenses-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 22px;
}
.expenses-header h1 {
  margin: 0 0 6px;
  font-size: 25px;
  font-weight: 700;
}
.expenses-header p {
  margin: 0;
  color: #78847d;
  font-size: 14px;
}
.expenses-refresh {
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
.expenses-refresh:disabled {
  opacity: .6;
  cursor: not-allowed;
}
.expenses-alert {
  padding: 12px 15px;
  border-radius: 8px;
  margin-bottom: 16px;
  font-size: 14px;
}
.expenses-error {
  background: #fff0ef;
  color: #a83d35;
}
.expenses-success {
  background: #eaf6ed;
  color: #28633b;
}
.expenses-stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 18px;
}
.expenses-stat-card {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 20px;
  background: white;
  border: 1px solid #e5ebe6;
  border-radius: 11px;
}
.expenses-stat-icon, .expenses-form-icon, .expenses-session-icon {
  display: grid;
  place-items: center;
  width: 45px;
  height: 45px;
  flex-shrink: 0;
  border-radius: 10px;
  background: #eaf3ec;
  color: #326747;
}
.expenses-stat-icon.amount-icon {
  background: #fff0e8;
  color: #b86636;
}
.expenses-stat-card div:last-child {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.expenses-stat-card span {
  color: #78847d;
  font-size: 13px;
}
.expenses-stat-card strong {
  font-size: 21px;
}
.expenses-session {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 15px 18px;
  margin-bottom: 18px;
  background: white;
  border: 1px solid #e5ebe6;
  border-radius: 10px;
}
.expenses-session div:last-child {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.expenses-session span, .expenses-session small {
  color: #78847d;
  font-size: 12px;
}
.expenses-session strong {
  font-size: 14px;
}
.expenses-main-grid {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 18px;
  margin-bottom: 22px;
}
.expenses-form, .expenses-info-card {
  display: flex;
  flex-direction: column;
  gap: 11px;
  padding: 22px;
  background: white;
  border: 1px solid #e5ebe6;
  border-radius: 12px;
}
.expenses-form-heading {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 9px;
}
.expenses-form-heading h3 {
  margin: 0 0 5px;
  font-size: 17px;
}
.expenses-form-heading p {
  margin: 0;
  color: #78847d;
  font-size: 12px;
}
.expenses-form label {
  margin-top: 3px;
  color: #425349;
  font-size: 13px;
  font-weight: 600;
}
.expenses-form input {
  box-sizing: border-box;
  width: 100%;
  padding: 11px 12px;
  border: 1px solid #dce5de;
  border-radius: 7px;
  outline: none;
  background: white;
  color: #26352d;
  font: inherit;
}
.expenses-form input:focus {
  border-color: #477957;
  box-shadow: 0 0 0 2px rgba(71,121,87,.1);
}
.expenses-submit {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin-top: 9px;
  padding: 12px;
  border: none;
  border-radius: 8px;
  background: #326747;
  color: white;
  font-weight: 600;
  cursor: pointer;
}
.expenses-submit:disabled {
  opacity: .55;
  cursor: not-allowed;
}
.expenses-hint {
  margin: 0;
  color: #a66b38;
  font-size: 12px;
}
.expenses-info-line {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding: 13px 0;
  border-bottom: 1px solid #edf0ed;
  font-size: 13px;
}
.expenses-info-line:last-child {
  border-bottom: none;
}
.expenses-info-line span {
  color: #78847d;
}
.expenses-info-line strong {
  color: #315b43;
}
.expenses-content {
  overflow: hidden;
  background: white;
  border: 1px solid #e5ebe6;
  border-radius: 12px;
}
.expenses-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  padding: 20px;
  border-bottom: 1px solid #edf0ed;
}
.expenses-toolbar h3 {
  margin: 0 0 5px;
  font-size: 17px;
}
.expenses-toolbar p {
  margin: 0;
  color: #78847d;
  font-size: 12px;
}
.expenses-search {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 260px;
  padding: 10px 12px;
  border: 1px solid #dce5de;
  border-radius: 8px;
  color: #78847d;
}
.expenses-search input {
  width: 100%;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  color: #26352d;
  font: inherit;
  font-size: 13px;
}
.expenses-search input::placeholder {
  color: #929b95;
}
.expenses-table-wrapper {
  width: 100%;
  overflow-x: auto;
}
.expenses-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  white-space: nowrap;
}
.expenses-table th {
  padding: 14px 18px;
  background: #f7f9f7;
  color: #64736a;
  font-size: 12px;
  font-weight: 600;
}
.expenses-table td {
  padding: 16px 18px;
  border-bottom: 1px solid #edf0ed;
  font-size: 13px;
}
.expenses-table tbody tr:last-child td {
  border-bottom: none;
}
.expenses-table td strong {
  color: #315b43;
}
.expenses-date {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: #64736a;
}
.expenses-amount {
  color: #315b43;
  font-weight: 600;
}
.expenses-no-data, .expenses-empty {
  padding: 35px !important;
  text-align: center;
  color: #78847d;
}
.expenses-footer {
  padding: 13px 18px;
  border-top: 1px solid #edf0ed;
  color: #78847d;
  font-size: 12px;
}
@media (max-width: 800px) {
  .expenses-main-grid {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 650px) {
  .expenses-stats {
    grid-template-columns: 1fr;
  }
  .expenses-toolbar {
    align-items: stretch;
    flex-direction: column;
  }
  .expenses-search {
    box-sizing: border-box;
    width: 100%;
  }
}
@media (max-width: 500px) {
  .expenses-header h1 {
    font-size: 21px;
  }
}
`

if (typeof document !== 'undefined' && !document.getElementById('expenses-styles')) {
  const style = document.createElement('style')
  style.id = 'expenses-styles'
  style.textContent = styles
  document.head.appendChild(style)
}