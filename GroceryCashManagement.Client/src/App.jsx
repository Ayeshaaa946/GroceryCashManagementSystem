
import { useState } from 'react'
import {
  LayoutDashboard,
  Package,
  Tags,
  Warehouse,
  Truck,
  ShoppingCart,
  Receipt,
  RotateCcw,
  Wallet,
  ChartNoAxesCombined,
  Users,
  Settings,
  Menu,
  Banknote,
  LogOut,
  Store
} from 'lucide-react'

import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import Categories from './pages/Categories'
import Inventory from './pages/Inventory'
import Suppliers from './pages/Suppliers'
import Purchases from './pages/Purchases'
import Sales from './pages/Sales'
import CashCounter from './pages/CashCounter'
import Returns from './pages/Returns'
import Expenses from './pages/Expenses'
import Reports from './pages/Reports'
import UsersPage from './pages/Users'
import SettingsPage from './pages/Settings'
import Login from './pages/Login'
import api from './services/api'

import './App.css'

function App() {
  const [user, setUser] = useState(null)
  const [activePage, setActivePage] = useState('Dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const handleLogin = (userData) => {
    setUser(userData)

    api.defaults.headers.common.Authorization =
      `Bearer ${userData.token}`

    setActivePage('Dashboard')
  }

  const handleLogout = () => {
    delete api.defaults.headers.common.Authorization
    setUser(null)
    setActivePage('Dashboard')
  }

  if (!user) {
    return <Login onLogin={handleLogin} />
  }

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, roles: ['Admin', 'Manager', 'Cashier'] },
    { name: 'Products', icon: Package, roles: ['Admin', 'Manager', 'Cashier'] },
    { name: 'Categories', icon: Tags, roles: ['Admin', 'Manager', 'Cashier'] },
    { name: 'Inventory', icon: Warehouse, roles: ['Admin', 'Manager', 'Cashier'] },
    { name: 'Suppliers', icon: Truck, roles: ['Admin', 'Manager'] },
    { name: 'Purchases', icon: ShoppingCart, roles: ['Admin', 'Manager'] },
    { name: 'Sales', icon: Receipt, roles: ['Admin', 'Manager', 'Cashier'] },
    { name: 'Cash Counter', icon: Banknote, roles: ['Admin', 'Manager', 'Cashier'] },
    { name: 'Returns', icon: RotateCcw, roles: ['Admin', 'Manager', 'Cashier'] },
    { name: 'Expenses', icon: Wallet, roles: ['Admin', 'Manager', 'Cashier'] },
    { name: 'Reports', icon: ChartNoAxesCombined, roles: ['Admin', 'Manager'] },
    { name: 'Users', icon: Users, roles: ['Admin'] },
    { name: 'Settings', icon: Settings, roles: ['Admin', 'Manager'] }
  ]

  const filteredMenuItems = menuItems.filter(item =>
    item.roles.includes(user.role)
  )

  const canAccessPage = (page) =>
    filteredMenuItems.some(item => item.name === page)

  const visiblePage = canAccessPage(activePage)
    ? activePage
    : 'Dashboard'

  const pages = {
    Dashboard: <Dashboard />,
    Products: <Products />,
    Categories: <Categories />,
    Inventory: <Inventory />,
    Suppliers: <Suppliers />,
    Purchases: <Purchases />,
    Sales: <Sales />,
    'Cash Counter': <CashCounter />,
    Returns: <Returns />,
    Expenses: <Expenses />,
    Reports: <Reports />,
    Users: <UsersPage />,
    Settings: <SettingsPage />
  }

  const initials = user.fullName
    ?.split(' ')
    .map(part => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <div className="app-container">

      <aside className={`sidebar ${sidebarOpen ? '' : 'collapsed'}`}>

        <div className="sidebar-header">
          <div className="logo-icon">
            <Store size={23} />
          </div>

          {sidebarOpen && (
            <div className="logo-text">
              <h2>Grocery Manager</h2>
              <span>Management System</span>
            </div>
          )}
        </div>

        <div className="sidebar-section-label">
          {sidebarOpen && <span>MAIN MENU</span>}
        </div>

        <nav className="sidebar-menu">
          {filteredMenuItems.map((item) => {
            const Icon = item.icon

            return (
              <button
                key={item.name}
                className={`menu-item ${
                  visiblePage === item.name ? 'active' : ''
                }`}
                onClick={() => setActivePage(item.name)}
                title={!sidebarOpen ? item.name : ''}
              >
                <Icon size={19} strokeWidth={2} />
                {sidebarOpen && <span>{item.name}</span>}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-footer">
          {sidebarOpen && (
            <span>Grocery & Cash Counter System</span>
          )}
        </div>

      </aside>

      <main className="main-content">

        <header className="topbar">

          <div className="topbar-left">
            <button
              className="menu-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              title="Toggle sidebar"
            >
              <Menu size={21} />
            </button>

            <div className="topbar-title">
              <h2>{visiblePage}</h2>
              <span>Grocery & Cash Counter Management</span>
            </div>
          </div>

          <div className="topbar-right">

            <div className="topbar-user">
              <div className="topbar-avatar">
                {initials}
              </div>

              <div className="topbar-user-info">
                <strong>{user.fullName}</strong>
                <span>{user.role}</span>
              </div>
            </div>

            <button
              className="logout-button"
              onClick={handleLogout}
              title="Logout"
            >
              <LogOut size={17} />
              <span>Logout</span>
            </button>

          </div>

        </header>

        <div className="content-area">
          {pages[visiblePage]}
        </div>

      </main>

    </div>
  )
}

export default App
