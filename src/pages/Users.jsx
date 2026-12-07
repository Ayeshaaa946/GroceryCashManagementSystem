import { useEffect, useState } from 'react'
import api from '../services/api'
import {
  Users,
  UserPlus,
  Pencil,
  RefreshCw,
  X,
  Search
} from 'lucide-react'

const initialForm = {
  fullName: '',
  username: '',
  password: '',
  roleID: '2'
}

export default function UsersPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [saving, setSaving] = useState(false)

  const fetchUsers = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/User')
      setUsers(response.data)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load users. Please check your connection and permissions.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const handleInputChange = (e) => {
    const { name, value } = e.target

    setForm(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const openAddForm = () => {
    setEditingUser(null)
    setForm(initialForm)
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  const openEditForm = (user) => {
    setEditingUser(user)

    setForm({
      fullName: user.fullName,
      username: user.username,
      password: '',
      roleID: String(user.roleID)
    })

    setError('')
    setSuccess('')
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingUser(null)
    setForm(initialForm)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    if (!form.fullName.trim() || !form.username.trim() || !form.password) {
      setError('Please fill in all fields, including the password.')
      return
    }

    const userData = {
      fullName: form.fullName.trim(),
      username: form.username.trim(),
      password: form.password,
      roleID: Number(form.roleID)
    }

    setSaving(true)

    try {
      if (editingUser) {
        await api.put(`/User/${editingUser.userID}`, userData)
        setSuccess('User updated successfully.')
      } else {
        await api.post('/User', userData)
        setSuccess('User added successfully.')
      }

      closeForm()
      await fetchUsers()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to save user. Please check the information and try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  const filteredUsers = users.filter(user =>
    `${user.fullName} ${user.username} ${user.roleName}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  )

  const getRoleColor = (role) => {
    if (role === 'Admin') return '#198754'
    if (role === 'Manager') return '#2563eb'
    return '#b7791f'
  }

  return (
    <div className="page-content">

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '15px',
        marginBottom: '25px'
      }}>
        <div>
          <h2 style={{ margin: 0 }}>User Management</h2>
          <p style={{ color: '#888', marginTop: '5px' }}>
            Manage system users and their access roles.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={fetchUsers}
            disabled={loading}
            style={secondaryButton}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={openAddForm}
            style={primaryButton}
          >
            <UserPlus size={17} />
            Add User
          </button>
        </div>
      </div>

      {error && !showForm && (
        <div style={errorBox}>{error}</div>
      )}

      {success && (
        <div style={successBox}>{success}</div>
      )}

      {showForm && (
        <div style={formCard}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px'
          }}>
            <h3 style={{ margin: 0 }}>
              {editingUser ? 'Edit User' : 'Add New User'}
            </h3>

            <button
              onClick={closeForm}
              style={closeButton}
              type="button"
            >
              <X size={20} />
            </button>
          </div>

          {error && (
            <div style={errorBox}>{error}</div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={formGrid}>
              <div>
                <label style={labelStyle}>Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  value={form.fullName}
                  onChange={handleInputChange}
                  placeholder="Enter full name"
                  required
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Username</label>
                <input
                  type="text"
                  name="username"
                  value={form.username}
                  onChange={handleInputChange}
                  placeholder="Enter username"
                  required
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>
                  {editingUser ? 'New Password' : 'Password'}
                </label>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleInputChange}
                  placeholder="Enter password"
                  required
                  style={inputStyle}
                />
                {editingUser && (
                  <small style={{ color: '#888' }}>
                    Enter a new password for this user.
                  </small>
                )}
              </div>

              <div>
                <label style={labelStyle}>User Role</label>
                <select
                  name="roleID"
                  value={form.roleID}
                  onChange={handleInputChange}
                  style={inputStyle}
                >
                  <option value="1">Admin</option>
                  <option value="2">Cashier</option>
                  <option value="3">Manager</option>
                </select>
              </div>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '10px',
              marginTop: '22px'
            }}>
              <button
                type="button"
                onClick={closeForm}
                style={secondaryButton}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                style={primaryButton}
              >
                {saving
                  ? 'Saving...'
                  : editingUser
                    ? 'Update User'
                    : 'Create User'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div style={tableCard}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '15px',
          marginBottom: '20px'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <Users color="#198754" size={22} />
            <h3 style={{ margin: 0 }}>All Users</h3>
            <span style={countBadge}>{users.length}</span>
          </div>

          <div style={searchBox}>
            <Search size={17} color="#888" />
            <input
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={searchInput}
            />
          </div>
        </div>

        {loading ? (
          <p style={{ color: '#888' }}>Loading users...</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>ID</th>
                  <th style={thStyle}>Full Name</th>
                  <th style={thStyle}>Username</th>
                  <th style={thStyle}>Role</th>
                  <th style={thStyle}>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{
                      textAlign: 'center',
                      padding: '30px',
                      color: '#888'
                    }}>
                      No users found.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map(user => (
                    <tr key={user.userID}>
                      <td style={tdStyle}>{user.userID}</td>

                      <td style={tdStyle}>
                        <strong>{user.fullName}</strong>
                      </td>

                      <td style={tdStyle}>{user.username}</td>

                      <td style={tdStyle}>
                        <span style={{
                          ...roleBadge,
                          color: getRoleColor(user.roleName),
                          background: `${getRoleColor(user.roleName)}15`
                        }}>
                          {user.roleName}
                        </span>
                      </td>

                      <td style={tdStyle}>
                        <button
                          onClick={() => openEditForm(user)}
                          style={editButton}
                        >
                          <Pencil size={15} />
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

const primaryButton = {
  background: '#198754',
  color: '#fff',
  border: 'none',
  borderRadius: '7px',
  padding: '10px 16px',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  cursor: 'pointer',
  fontWeight: '600'
}

const secondaryButton = {
  background: '#fff',
  color: '#444',
  border: '1px solid #ddd',
  borderRadius: '7px',
  padding: '10px 15px',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  cursor: 'pointer'
}

const formCard = {
  background: '#fff',
  padding: '25px',
  borderRadius: '12px',
  border: '1px solid #e5e7eb',
  marginBottom: '22px'
}

const tableCard = {
  background: '#fff',
  padding: '25px',
  borderRadius: '12px',
  border: '1px solid #e5e7eb'
}

const formGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  gap: '20px'
}

const labelStyle = {
  display: 'block',
  marginBottom: '8px',
  fontWeight: '600',
  fontSize: '14px',
  color: '#444'
}

const inputStyle = {
  width: '100%',
  padding: '11px',
  border: '1px solid #ddd',
  borderRadius: '7px',
  outline: 'none',
  boxSizing: 'border-box',
  fontSize: '14px'
}

const closeButton = {
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  color: '#666'
}

const errorBox = {
  background: '#fff0f0',
  color: '#dc3545',
  padding: '12px',
  borderRadius: '7px',
  marginBottom: '15px'
}

const successBox = {
  background: '#e9f7ef',
  color: '#198754',
  padding: '12px',
  borderRadius: '7px',
  marginBottom: '15px'
}

const countBadge = {
  background: '#e9f7ef',
  color: '#198754',
  padding: '4px 10px',
  borderRadius: '20px',
  fontSize: '13px',
  fontWeight: '600'
}

const searchBox = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  border: '1px solid #ddd',
  borderRadius: '7px',
  padding: '8px 12px'
}

const searchInput = {
  border: 'none',
  outline: 'none',
  fontSize: '14px',
  width: '180px'
}

const tableStyle = {
  width: '100%',
  borderCollapse: 'collapse',
  textAlign: 'left',
  minWidth: '650px'
}

const thStyle = {
  padding: '14px',
  background: '#f8faf9',
  color: '#555',
  fontSize: '13px',
  borderBottom: '1px solid #eee'
}

const tdStyle = {
  padding: '15px 14px',
  borderBottom: '1px solid #eee',
  fontSize: '14px',
  color: '#444'
}

const roleBadge = {
  padding: '5px 11px',
  borderRadius: '20px',
  fontSize: '12px',
  fontWeight: '600'
}

const editButton = {
  background: '#e9f7ef',
  color: '#198754',
  border: 'none',
  borderRadius: '6px',
  padding: '7px 11px',
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  cursor: 'pointer'
}