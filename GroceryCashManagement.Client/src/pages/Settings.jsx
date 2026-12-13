import { useEffect, useState } from 'react'
import api from '../services/api'
import { RefreshCw, Server, CheckCircle, XCircle } from 'lucide-react'

export default function Settings() {
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const checkConnection = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/System/status')
      setStatus(response.data)
    } catch (err) {
      setStatus(null)
      setError('Unable to connect to the backend.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    checkConnection()
  }, [])

  return (
    <div className="page-content">
      <div style={{ marginBottom: '25px' }}>
        <h2>Settings</h2>
        <p style={{ color: '#888', marginTop: '5px' }}>
          Manage application information and check system status.
        </p>
      </div>

      <div style={{
        background: '#fff',
        padding: '25px',
        borderRadius: '12px',
        border: '1px solid #e5e7eb',
        maxWidth: '650px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '20px'
        }}>
          <Server size={24} color="#198754" />
          <div>
            <h3 style={{ margin: 0 }}>System Status</h3>
            <p style={{ color: '#888', margin: '5px 0 0' }}>
              Backend API connection
            </p>
          </div>
        </div>

        {loading ? (
          <p>Checking connection...</p>
        ) : error ? (
          <div style={{ color: '#dc3545' }}>
            <XCircle size={20} style={{ verticalAlign: 'middle' }} />
            <span style={{ marginLeft: '8px' }}>{error}</span>
          </div>
        ) : (
          <div style={{ color: '#198754' }}>
            <CheckCircle size={20} style={{ verticalAlign: 'middle' }} />
            <span style={{ marginLeft: '8px', fontWeight: '600' }}>
              {status?.status}
            </span>
            <p style={{ color: '#555', marginTop: '10px' }}>
              {status?.message}
            </p>
          </div>
        )}

        <button
          onClick={checkConnection}
          disabled={loading}
          style={{
            marginTop: '20px',
            padding: '10px 16px',
            background: '#198754',
            color: '#fff',
            border: 'none',
            borderRadius: '7px',
            cursor: loading ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <RefreshCw size={16} />
          Check Connection
        </button>
      </div>

      <div style={{
        background: '#fff',
        padding: '25px',
        borderRadius: '12px',
        border: '1px solid #e5e7eb',
        maxWidth: '650px',
        marginTop: '20px'
      }}>
        <h3>Application Information</h3>
        <p><strong>Application:</strong> Grocery & Cash Counter Management System</p>
        <p><strong>Frontend:</strong> React + Vite</p>
        <p><strong>Backend:</strong> ASP.NET Core Web API</p>
        <p><strong>Database:</strong> SQL Server</p>
      </div>
    </div>
  )
}