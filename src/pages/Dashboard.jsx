
import { useState, useEffect } from "react";
import {
  Package,
  Receipt,
  Wallet,
  Warehouse,
  RefreshCw,
  TrendingUp,
  AlertTriangle,
  Store,
  CalendarDays
} from "lucide-react";
import api from "../services/api";

function getList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.$values)) return data.$values;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.items)) return data.items;
  return [];
}

function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const [dashboardRes, inventoryRes, productsRes] =
        await Promise.all([
          api.get("/Dashboard"),
          api.get("/Inventory"),
          api.get("/Product")
        ]);

      const data = dashboardRes.data;
      const inventory = getList(inventoryRes.data);
      const products = getList(productsRes.data);

      setDashboard(data);

      const lowStockItems = inventory
        .filter(item =>
          Number(item.quantity) <= Number(item.reorderLevel)
        )
        .map(item => {
          const product = products.find(
            p => p.productID === item.productID
          );

          return {
            ...item,
            productName:
              product?.productName || `Product ${item.productID}`
          };
        });

      setLowStock(lowStockItems);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const money = value =>
    `Rs. ${Number(value || 0).toLocaleString()}`;

  const formatDate = date =>
    date ? new Date(date).toLocaleString() : "—";

  const today = new Date().toLocaleDateString("en-PK", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  if (loading) {
    return (
      <div className="dashboard-loading">
        <RefreshCw className="loading-icon" size={25} />
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-error">
        <AlertTriangle size={28} />
        <h3>Dashboard unavailable</h3>
        <p>{error}</p>
        <button className="add-button" onClick={loadDashboard}>
          <RefreshCw size={17} />
          Try Again
        </button>
      </div>
    );
  }

  const stats = [
    {
      title: "Total Products",
      value: dashboard?.totalProducts ?? 0,
      description: "Products in your system",
      icon: Package,
      color: "green"
    },
    {
      title: "Today's Sales",
      value: dashboard?.todaysSales ?? 0,
      description: "Sales recorded today",
      icon: Receipt,
      color: "orange"
    },
    {
      title: "Today's Revenue",
      value: money(dashboard?.todaysRevenue),
      description: "Revenue recorded today",
      icon: Wallet,
      color: "blue"
    },
    {
      title: "Low Stock Products",
      value: dashboard?.lowStockProducts ?? 0,
      description: "Products needing attention",
      icon: Warehouse,
      color: "red"
    }
  ];

  const transactions = getList(dashboard?.recentTransactions);

  return (
    <div className="dashboard-page">

      <section className="dashboard-welcome">
        <div className="welcome-content">
          <div className="welcome-label">
            <Store size={15} />
            GROCERY STORE MANAGEMENT
          </div>

          <h2>Welcome back!</h2>

          <p>
            Here's an overview of your store's activity.
            Keep track of your sales, products and inventory
            all in one place.
          </p>

          <p>
            <CalendarDays size={15} />
            {" "}{today}
          </p>
        </div>

        <div className="welcome-decoration">
          <div className="welcome-icon">
            <Store size={58} />
          </div>
        </div>
      </section>

      <section>
        <div className="panel-heading">
          <div>
            <h3>Store Overview</h3>
            <p>Your store's key performance indicators</p>
          </div>

          <button className="add-button" onClick={loadDashboard}>
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <div className="dashboard-cards">
          {stats.map(stat => {
            const Icon = stat.icon;

            return (
              <div className="stat-card" key={stat.title}>
                <div className="stat-top">
                  <span>{stat.title}</span>

                  <div className={`stat-icon ${stat.color}`}>
                    <Icon size={21} />
                  </div>
                </div>

                <h2>{stat.value}</h2>
                <p>{stat.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="dashboard-bottom">

        <div className="panel transactions-panel">
          <div className="panel-heading">
            <div>
              <h3>Recent Transactions</h3>
              <p>Latest recorded sales</p>
            </div>

            <div className="panel-heading-icon">
              <TrendingUp size={20} />
            </div>
          </div>

          {transactions.length === 0 ? (
            <div className="empty-dashboard">
              <Receipt size={32} />
              <h3>No transactions yet</h3>
              <p>Recent sales will appear here.</p>
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Sale ID</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {transactions.map(sale => (
                    <tr key={sale.saleID}>
                      <td>
                        <strong>#{sale.saleID}</strong>
                      </td>

                      <td>{formatDate(sale.saleDate)}</td>

                      <td>
                        <strong>{money(sale.totalAmount)}</strong>
                      </td>

                      <td>
                        <span className={`status-badge ${
                          String(sale.status || "").toLowerCase() === "completed"
                            ? "completed"
                            : "other"
                        }`}>
                          {sale.status || "—"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Low Stock Alerts</h3>
              <p>Products that need restocking</p>
            </div>

            <div className="panel-heading-icon warning-icon">
              <AlertTriangle size={20} />
            </div>
          </div>

          {lowStock.length === 0 ? (
            <div className="empty-dashboard">
              <Package size={32} />
              <h3>Stock levels look good</h3>
              <p>There are no products below their reorder levels.</p>
            </div>
          ) : (
            <div className="low-stock-list">
              {lowStock.map(item => (
                <div
                  className="low-stock-item"
                  key={item.productID}
                >
                  <div className="low-stock-product-icon">
                    <Package size={19} />
                  </div>

                  <div className="low-stock-info">
                    <strong>{item.productName}</strong>
                    <span>
                      Reorder level: {item.reorderLevel}
                    </span>
                  </div>

                  <div className="stock-quantity">
                    <strong>{item.quantity}</strong>
                    <span>Available</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </section>

    </div>
  );
}

export default Dashboard;
