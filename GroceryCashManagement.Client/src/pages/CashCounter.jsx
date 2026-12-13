import { useEffect, useState } from 'react'
import {
  Banknote,
  Wallet,
  Plus,
  Lock,
  RefreshCw,
  Receipt,
  Clock,
  CircleDollarSign
} from 'lucide-react'
import api from '../services/api'

const USER_ID = 1

function CashCounter() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [openingBalance, setOpeningBalance] = useState('')
  const [description, setDescription] = useState('')
  const [expenseAmount, setExpenseAmount] = useState('')
  const [closingCash, setClosingCash] = useState('')

  const sessionID = session?.sessionID ?? session?.SessionID ?? session?.id ?? session?.Id

  const getError = (err) => {
    return err.response?.data?.message ||
      err.response?.data?.title ||
      err.response?.data ||
      err.message ||
      'Something went wrong.'
  }

  const loadSession = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get(`/CashManagement/current/${USER_ID}`)
      const data = response.data?.data ?? response.data?.result ?? response.data

      if (data && (data.sessionID || data.SessionID || data.id || data.Id)) {
        setSession(data)
      } else {
        setSession(data?.isOpen === false ? null : data || null)
      }
    } catch (err) {
      if (err.response?.status === 404) {
        setSession(null)
      } else {
        setError(getError(err))
        setSession(null)
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSession()
  }, [])

  const openSession = async (e) => {
    e.preventDefault()
    if (openingBalance === '' || Number(openingBalance) < 0) {
      setError('Enter a valid opening cash amount.')
      return
    }

    setSaving(true)
    setError('')
    setMessage('')

    try {
      await api.post('/CashManagement/open', {
        userID: USER_ID,
        openingBalance: Number(openingBalance)
      })

      setOpeningBalance('')
      setMessage('Cash session opened successfully.')
      await loadSession()
    } catch (err) {
      setError(getError(err))
    } finally {
      setSaving(false)
    }
  }

  const addExpense = async (e) => {
    e.preventDefault()

    if (!sessionID) {
      setError('No active cash session was found.')
      return
    }

    if (!description.trim() || expenseAmount === '' || Number(expenseAmount) <= 0) {
      setError('Enter an expense description and a valid amount.')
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
        amount: Number(expenseAmount)
      })

      setDescription('')
      setExpenseAmount('')
      setMessage('Expense recorded successfully.')
      await loadSession()
    } catch (err) {
      setError(getError(err))
    } finally {
      setSaving(false)
    }
  }

  const closeSession = async (e) => {
    e.preventDefault()

    if (!sessionID) {
      setError('No active cash session was found.')
      return
    }

    if (closingCash === '' || Number(closingCash) < 0) {
      setError('Enter the actual closing cash amount.')
      return
    }

    const confirmed = window.confirm('Are you sure you want to close this cash session?')
    if (!confirmed) return

    setSaving(true)
    setError('')
    setMessage('')

    try {
      await api.post('/CashManagement/close', {
        sessionID: Number(sessionID),
        userID: USER_ID,
        actualClosingCash: Number(closingCash)
      })

      setClosingCash('')
      setSession(null)
      setMessage('Cash session closed successfully.')
      await loadSession()
    } catch (err) {
      setError(getError(err))
    } finally {
      setSaving(false)
    }
  }

  const openingAmount =
    session?.openingBalance ?? session?.OpeningBalance

  const sessionDate =
    session?.openingDate ??
    session?.openedAt ??
    session?.startTime ??
    session?.sessionDate ??
    session?.SessionDate

  return (
    <div className="cash-counter-page">
      <div className="cash-header">
        <div>
          <h1>Cash Counter</h1>
          <p>Manage your daily cash sessions and expenses</p>
        </div>
        <button className="cash-refresh" onClick={loadSession} disabled={loading}>
          <RefreshCw size={17} className={loading ? 'cash-spinning' : ''} />
          Refresh
        </button>
      </div>

      {error && <div className="cash-alert cash-error">{String(error)}</div>}
      {message && <div className="cash-alert cash-success">{message}</div>}

      {loading ? (
        <div className="cash-empty">Loading cash session...</div>
      ) : (
        <>
          <div className="cash-status-card">
            <div className="cash-status-icon">
              <Banknote size={27} />
            </div>
            <div className="cash-status-info">
              <span>Session Status</span>
              <strong>{sessionID ? 'Session Open' : 'No Active Session'}</strong>
              <small>
                {sessionID
                  ? 'You can record expenses or close this session.'
                  : 'Open a new session to start managing cash.'}
              </small>
            </div>
            <span className={`cash-status-pill ${sessionID ? 'is-open' : 'is-closed'}`}>
              {sessionID ? 'Open' : 'Closed'}
            </span>
          </div>

          {sessionID ? (
            <>
              <div className="cash-info-grid">
                <div className="cash-info-card">
                  <Wallet size={21} />
                  <span>Opening Balance</span>
                  <strong>
                    Rs. {Number(openingAmount ?? 0).toLocaleString()}
                  </strong>
                </div>
                <div className="cash-info-card">
                  <Receipt size={21} />
                  <span>Session ID</span>
                  <strong>#{sessionID}</strong>
                </div>
                <div className="cash-info-card">
                  <Clock size={21} />
                  <span>Session Date</span>
                  <strong>
                    {sessionDate
                      ? new Date(sessionDate).toLocaleDateString()
                      : '—'}
                  </strong>
                </div>
              </div>

              <div className="cash-forms-grid">
                <form className="cash-form-card" onSubmit={addExpense}>
                  <div className="cash-form-heading">
                    <div className="cash-form-icon">
                      <Plus size={20} />
                    </div>
                    <div>
                      <h3>Add Expense</h3>
                      <p>Record money spent during this session</p>
                    </div>
                  </div>

                  <label>Expense Description</label>
                  <input
                    type="text"
                    placeholder="e.g. Shop supplies"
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
                    value={expenseAmount}
                    onChange={(e) => setExpenseAmount(e.target.value)}
                    required
                  />

                  <button className="cash-primary-btn" type="submit" disabled={saving}>
                    <Plus size={17} />
                    {saving ? 'Saving...' : 'Record Expense'}
                  </button>
                </form>

                <form className="cash-form-card" onSubmit={closeSession}>
                  <div className="cash-form-heading">
                    <div className="cash-form-icon close-icon">
                      <Lock size={20} />
                    </div>
                    <div>
                      <h3>Close Cash Session</h3>
                      <p>Enter the cash counted at the end of the day</p>
                    </div>
                  </div>

                  <label>Actual Closing Cash (Rs.)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Enter counted cash"
                    value={closingCash}
                    onChange={(e) => setClosingCash(e.target.value)}
                    required
                  />

                  <div className="cash-note">
                    Enter the actual amount of cash physically available in the counter.
                  </div>

                  <button className="cash-close-btn" type="submit" disabled={saving}>
                    <Lock size={17} />
                    {saving ? 'Processing...' : 'Close Session'}
                  </button>
                </form>
              </div>
            </>
          ) : (
            <form className="cash-form-card cash-open-form" onSubmit={openSession}>
              <div className="cash-form-heading">
                <div className="cash-form-icon">
                  <CircleDollarSign size={21} />
                </div>
                <div>
                  <h3>Open Cash Session</h3>
                  <p>Enter the starting cash available in your counter</p>
                </div>
              </div>

              <label>Opening Balance (Rs.)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="Enter starting cash"
                value={openingBalance}
                onChange={(e) => setOpeningBalance(e.target.value)}
                required
              />

              <button className="cash-primary-btn" type="submit" disabled={saving}>
                <Banknote size={17} />
                {saving ? 'Opening...' : 'Open Cash Session'}
              </button>
            </form>
          )}
        </>
      )}
    </div>
  )
}

export default CashCounter

const styles = `
.cash-counter-page {
  padding: 4px 2px 25px;
  color: #26352d;
}
.cash-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 22px;
}
.cash-header h1 {
  margin: 0 0 6px;
  font-size: 25px;
  font-weight: 700;
}
.cash-header p {
  margin: 0;
  color: #78847d;
  font-size: 14px;
}
.cash-refresh {
  display: flex;
  align-items: center;
  gap: 8px;
  border: 1px solid #dce5de;
  background: white;
  color: #315b43;
  border-radius: 8px;
  padding: 10px 14px;
  cursor: pointer;
}
.cash-refresh:disabled { opacity: .6; cursor: not-allowed; }
.cash-spinning { animation: cash-spin 1s linear infinite; }
@keyframes cash-spin { to { transform: rotate(360deg); } }
.cash-alert {
  padding: 12px 15px;
  border-radius: 8px;
  margin-bottom: 16px;
  font-size: 14px;
}
.cash-error { background: #fff0ef; color: #a83d35; }
.cash-success { background: #eaf6ed; color: #28633b; }
.cash-status-card {
  display: flex;
  align-items: center;
  gap: 15px;
  background: white;
  border: 1px solid #e5ebe6;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
}
.cash-status-icon, .cash-form-icon {
  width: 45px;
  height: 45px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  background: #eaf3ec;
  color: #326747;
  flex-shrink: 0;
}
.cash-status-info { display: flex; flex-direction: column; gap: 4px; flex: 1; }
.cash-status-info span, .cash-info-card span {
  color: #78847d;
  font-size: 13px;
}
.cash-status-info strong { font-size: 17px; }
.cash-status-info small { color: #78847d; font-size: 12px; }
.cash-status-pill {
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}
.cash-status-pill.is-open { background: #e7f5e9; color: #28733d; }
.cash-status-pill.is-closed { background: #f0f1f0; color: #68736c; }
.cash-info-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 15px;
  margin-bottom: 20px;
}
.cash-info-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 9px;
  background: white;
  border: 1px solid #e5ebe6;
  border-radius: 11px;
  padding: 18px;
}
.cash-info-card svg { color: #477957; }
.cash-info-card strong { font-size: 19px; }
.cash-forms-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}
.cash-form-card {
  background: white;
  border: 1px solid #e5ebe6;
  border-radius: 12px;
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 11px;
}
.cash-form-heading {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}
.cash-form-heading h3 { margin: 0 0 5px; font-size: 17px; }
.cash-form-heading p { margin: 0; color: #78847d; font-size: 12px; }
.cash-form-icon.close-icon { background: #fff0e8; color: #b86636; }
.cash-form-card label {
  font-size: 13px;
  font-weight: 600;
  color: #425349;
  margin-top: 3px;
}
.cash-form-card input {
  width: 100%;
  box-sizing: border-box;
  padding: 11px 12px;
  border: 1px solid #dce5de;
  border-radius: 7px;
  outline: none;
  color: #26352d;
  background: white;
  font: inherit;
}
.cash-form-card input:focus {
  border-color: #477957;
  box-shadow: 0 0 0 2px rgba(71,121,87,.1);
}
.cash-primary-btn, .cash-close-btn {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  border: 0;
  border-radius: 8px;
  padding: 12px;
  margin-top: 9px;
  color: white;
  font-weight: 600;
  cursor: pointer;
}
.cash-primary-btn { background: #326747; }
.cash-close-btn { background: #b86636; }
.cash-primary-btn:disabled, .cash-close-btn:disabled {
  opacity: .6;
  cursor: not-allowed;
}
.cash-note {
  padding: 10px;
  background: #f7f8f6;
  border-radius: 7px;
  color: #78847d;
  font-size: 12px;
  line-height: 1.5;
}
.cash-open-form { max-width: 520px; }
.cash-empty {
  padding: 35px;
  text-align: center;
  color: #78847d;
  background: white;
  border-radius: 10px;
}
@media (max-width: 750px) {
  .cash-info-grid { grid-template-columns: 1fr; }
  .cash-forms-grid { grid-template-columns: 1fr; }
}
@media (max-width: 500px) {
  .cash-header { align-items: flex-start; }
  .cash-header h1 { font-size: 21px; }
  .cash-status-card { flex-wrap: wrap; }
}
`

if (typeof document !== 'undefined' && !document.getElementById('cash-counter-styles')) {
  const style = document.createElement('style')
  style.id = 'cash-counter-styles'
  style.textContent = styles
  document.head.appendChild(style)
}