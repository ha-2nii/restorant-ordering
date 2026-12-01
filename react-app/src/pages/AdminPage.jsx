import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import * as adminApi from '../api/adminApi.js'
import '../styles/admin.css'

const EMPTY_STATS = {
  total_revenue: 0,
  today_revenue: 0,
  total_orders: 0,
  active_orders: 0,
  delivered_orders: 0,
  total_menu_items: 0,
  available_menu_items: 0,
  total_customers: 0,
}

function statusBadgeClass(status) {
  const map = {
    pending: 'status-badge-pending',
    preparing: 'status-badge-preparing',
    on_the_way: 'status-badge-on_the_way',
    delivered: 'status-badge-delivered',
    cancelled: 'status-badge-cancelled',
  }
  return `badge-status ${map[status] || 'status-badge-pending'}`
}

export default function AdminPage() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { showToast } = useToast()

  const [activeSection, setActiveSection] = useState('dashboard')
  const [adminData, setAdminData] = useState({ stats: EMPTY_STATS, orders: [], menu: [], customers: [] })
  const [orderFilter, setOrderFilter] = useState('all')
  const [orderSearch, setOrderSearch] = useState('')
  const [menuSearch, setMenuSearch] = useState('')
  const [customerSearch, setCustomerSearch] = useState('')
  const [dishModalOpen, setDishModalOpen] = useState(false)
  const [editingDish, setEditingDish] = useState(null)
  const [orderDetailModal, setOrderDetailModal] = useState(null)
  const [isMobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [isLoading, setLoading] = useState(false)
  const [dishForm, setDishForm] = useState({ name: '', category: 'Habesha', price: '', image: '', description: '', is_available: 1 })

  // Auth guard
  useEffect(() => {
    if (!user) {
      const demo = window.confirm('You are not logged in. Continue as Demo Admin?')
      if (demo) {
        // proceed
      } else {
        navigate('/login')
      }
    } else if (user.role !== 'admin') {
      const demo = window.confirm('You need admin access. Continue as Demo Admin?')
      if (!demo) navigate('/')
    }
  }, [])

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const results = await Promise.allSettled([
        adminApi.fetchStats(),
        adminApi.fetchAdminOrders(),
        adminApi.fetchAdminMenu(),
        adminApi.fetchCustomers(),
      ])

      let stats = EMPTY_STATS
      let apiOrders = []
      let menu = []
      let customers = []

      if (results[0].status === 'fulfilled' && results[0].value?.success) {
        stats = results[0].value.stats || EMPTY_STATS
      }
      if (results[1].status === 'fulfilled' && results[1].value?.success) {
        apiOrders = results[1].value.orders || []
      }
      if (results[2].status === 'fulfilled' && results[2].value?.success) {
        menu = results[2].value.items || []
      }
      if (results[3].status === 'fulfilled' && results[3].value?.success) {
        customers = results[3].value.customers || []
      }

      // Merge local orders
      const localOrders = JSON.parse(localStorage.getItem('habeshabites_admin_orders') || '[]')
      const orderNums = new Set(apiOrders.map(o => o.order_number))
      const merged = [...apiOrders, ...localOrders.filter(o => !orderNums.has(o.order_number))]

      // Compute stats from local if API unavailable
      if (merged.length > 0 && stats.total_orders === 0) {
        stats = {
          ...stats,
          total_orders: merged.length,
          active_orders: merged.filter(o => ['pending', 'preparing', 'on_the_way'].includes(o.status)).length,
          delivered_orders: merged.filter(o => o.status === 'delivered').length,
          total_revenue: merged.reduce((s, o) => s + parseFloat(o.total_amount || 0), 0),
          total_menu_items: menu.length,
          total_customers: customers.length,
        }
      }

      setAdminData({ stats, orders: merged, menu, customers })
    } catch (err) {
      // Load from localStorage only
      const localOrders = JSON.parse(localStorage.getItem('habeshabites_admin_orders') || '[]')
      const localMenu = JSON.parse(localStorage.getItem('habeshabites_admin_menu') || '[]')
      setAdminData({
        stats: {
          ...EMPTY_STATS,
          total_orders: localOrders.length,
          active_orders: localOrders.filter(o => ['pending', 'preparing'].includes(o.status)).length,
          total_revenue: localOrders.reduce((s, o) => s + parseFloat(o.total_amount || 0), 0),
          total_menu_items: localMenu.length,
        },
        orders: localOrders,
        menu: localMenu,
        customers: [],
      })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadData() }, [loadData])

  async function handleStatusChange(orderId, newStatus) {
    try {
      await adminApi.updateOrderStatus(orderId, newStatus)
    } catch (_) {}
    // Update local state and localStorage
    setAdminData(prev => ({
      ...prev,
      orders: prev.orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o),
    }))
    const local = JSON.parse(localStorage.getItem('habeshabites_admin_orders') || '[]')
    localStorage.setItem('habeshabites_admin_orders', JSON.stringify(
      local.map(o => o.id === orderId ? { ...o, status: newStatus } : o)
    ))
    showToast('Order status updated', 'success')
  }

  async function handleSaveDish(e) {
    e.preventDefault()
    const dishData = { ...dishForm, price: parseFloat(dishForm.price), id: editingDish?.id }
    try {
      await adminApi.saveDish(dishData)
    } catch (_) {}
    const local = JSON.parse(localStorage.getItem('habeshabites_admin_menu') || '[]')
    if (editingDish?.id) {
      const updated = local.map(d => d.id === editingDish.id ? { ...d, ...dishData } : d)
      localStorage.setItem('habeshabites_admin_menu', JSON.stringify(updated))
      setAdminData(prev => ({ ...prev, menu: prev.menu.map(d => d.id === editingDish.id ? { ...d, ...dishData } : d) }))
    } else {
      const newDish = { ...dishData, id: Date.now(), is_available: 1 }
      local.unshift(newDish)
      localStorage.setItem('habeshabites_admin_menu', JSON.stringify(local))
      setAdminData(prev => ({ ...prev, menu: [newDish, ...prev.menu] }))
    }
    showToast(editingDish ? 'Dish updated' : 'Dish added', 'success')
    setDishModalOpen(false)
    setEditingDish(null)
  }

  async function handleDeleteDish(id) {
    if (!window.confirm('Delete this dish?')) return
    try { await adminApi.deleteDish(id) } catch (_) {}
    const local = JSON.parse(localStorage.getItem('habeshabites_admin_menu') || '[]')
    localStorage.setItem('habeshabites_admin_menu', JSON.stringify(local.filter(d => d.id !== id)))
    setAdminData(prev => ({ ...prev, menu: prev.menu.filter(d => d.id !== id) }))
    showToast('Dish deleted', 'info')
  }

  async function handleToggleDish(id, available) {
    try { await adminApi.toggleDish(id, available) } catch (_) {}
    const local = JSON.parse(localStorage.getItem('habeshabites_admin_menu') || '[]')
    localStorage.setItem('habeshabites_admin_menu', JSON.stringify(local.map(d => d.id === id ? { ...d, is_available: available ? 1 : 0 } : d)))
    setAdminData(prev => ({ ...prev, menu: prev.menu.map(d => d.id === id ? { ...d, is_available: available ? 1 : 0 } : d) }))
  }

  function openDishModal(dish = null) {
    setEditingDish(dish)
    setDishForm(dish ? { name: dish.name || '', category: dish.category || 'Habesha', price: dish.price || '', image: dish.image || '', description: dish.description || '', is_available: dish.is_available ?? 1 } : { name: '', category: 'Habesha', price: '', image: '', description: '', is_available: 1 })
    setDishModalOpen(true)
  }

  const filteredOrders = adminData.orders.filter(o => {
    const matchFilter = orderFilter === 'all' || o.status === orderFilter
    const q = orderSearch.toLowerCase()
    const matchSearch = !q || (o.order_number || '').toLowerCase().includes(q) || (o.customer_name || '').toLowerCase().includes(q)
    return matchFilter && matchSearch
  })

  const filteredMenu = adminData.menu.filter(d => {
    const q = menuSearch.toLowerCase()
    return !q || (d.name || '').toLowerCase().includes(q)
  })

  const filteredCustomers = adminData.customers.filter(c => {
    const q = customerSearch.toLowerCase()
    return !q || (c.name || '').toLowerCase().includes(q) || (c.email || '').toLowerCase().includes(q)
  })

  const pendingCount = adminData.orders.filter(o => o.status === 'pending').length

  const sectionTitles = {
    dashboard: { title: 'Dashboard Overview', sub: 'Live business intelligence' },
    orders: { title: 'Live Orders', sub: 'Manage and update order statuses' },
    menu: { title: 'Menu Management', sub: 'Add, edit and remove menu items' },
    customers: { title: 'Customers', sub: 'View customer accounts' },
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--admin-bg, #f4f6f8)' }}>
      {/* Sidebar */}
      <aside className={`admin-sidebar${isMobileSidebarOpen ? ' show' : ''}`} id="adminSidebar">
        <div className="sidebar-brand">
          <Link to="/" className="brand-wrapper" title="Back to store">
            <div className="brand-logo-icon"><i className="fa-solid fa-utensils"></i></div>
            <div className="brand-titles">
              <span className="brand-main">Habesha<span>Bites</span></span>
              <span className="brand-badge"><i className="fa-solid fa-shield-halved"></i> Admin Portal</span>
            </div>
          </Link>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-label">Main Menu</div>
          {[
            { key: 'dashboard', icon: 'fa-chart-pie', label: 'Dashboard' },
            { key: 'orders', icon: 'fa-boxes-stacked', label: 'Live Orders', badge: pendingCount },
            { key: 'menu', icon: 'fa-utensils', label: 'Menu Management' },
            { key: 'customers', icon: 'fa-users', label: 'Customers' },
          ].map(nav => (
            <button
              key={nav.key}
              className={`nav-btn${activeSection === nav.key ? ' active' : ''}`}
              onClick={() => setActiveSection(nav.key)}
            >
              <i className={`fa-solid ${nav.icon}`}></i>
              <span>{nav.label}</span>
              {nav.badge > 0 && <span className="nav-badge">{nav.badge}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <Link to="/" className="btn-visit-store">
            <i className="fa-solid fa-store"></i> Visit Store
          </Link>
          <div className="admin-user-pill">
            <div className="admin-avatar">
              {(user?.name || 'A')[0].toUpperCase()}
            </div>
            <div className="admin-meta">
              <div className="admin-name">{user?.name || 'Demo Admin'}</div>
              <div className="admin-role">Administrator</div>
            </div>
            <button className="btn-admin-logout" title="Logout" onClick={() => { logout(); navigate('/') }}>
              <i className="fa-solid fa-right-from-bracket"></i>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Wrapper */}
      <div className="admin-main-wrapper">
        {/* Top Header */}
        <header className="admin-header">
          <div className="header-left">
            <button className="btn-mobile-sidebar" onClick={() => setMobileSidebarOpen(o => !o)}>
              <i className="fa-solid fa-bars"></i>
            </button>
            <div className="page-headline">
              <h1>{sectionTitles[activeSection]?.title}</h1>
              <p>{sectionTitles[activeSection]?.sub}</p>
            </div>
          </div>
          <div className="header-actions">
            <span className="live-pill">
              <span className="live-dot"></span> Live
            </span>
            <button className="btn-admin-action btn-refresh" onClick={loadData}>
              <i className="fa-solid fa-rotate-right"></i> Refresh
            </button>
            {activeSection === 'menu' && (
              <button className="btn-admin-action btn-primary-admin" onClick={() => openDishModal()}>
                <i className="fa-solid fa-plus"></i> Add Dish
              </button>
            )}
          </div>
        </header>

        {/* Content */}
        <main className="admin-content">
          {/* DASHBOARD */}
          {activeSection === 'dashboard' && (
            <div>
              <div className="stats-grid">
                {[
                  { label: 'Total Revenue', value: `${parseFloat(adminData.stats.total_revenue || 0).toFixed(2)} Birr`, sub: `Today: ${parseFloat(adminData.stats.today_revenue || 0).toFixed(2)} Birr`, icon: 'fa-coins', cls: 'icon-revenue' },
                  { label: 'Total Orders', value: adminData.stats.total_orders || 0, sub: `Delivered: ${adminData.stats.delivered_orders || 0}`, icon: 'fa-bag-shopping', cls: 'icon-orders' },
                  { label: 'Active Orders', value: adminData.stats.active_orders || 0, sub: 'In progress', icon: 'fa-fire-burner', cls: 'icon-active' },
                  { label: 'Menu Items', value: adminData.stats.total_menu_items || 0, sub: `Available: ${adminData.stats.available_menu_items || 0}`, icon: 'fa-utensils', cls: 'icon-menu' },
                ].map(kpi => (
                  <div key={kpi.label} className="kpi-card">
                    <div className="kpi-info">
                      <h3>{kpi.label}</h3>
                      <div className="kpi-value">{kpi.value}</div>
                      <div className="kpi-trend trend-up">{kpi.sub}</div>
                    </div>
                    <div className={`kpi-icon ${kpi.cls}`}>
                      <i className={`fa-solid ${kpi.icon}`}></i>
                    </div>
                  </div>
                ))}
              </div>

              {/* Recent Orders Table */}
              <div className="dash-panel">
                <div className="panel-header">
                  <span className="panel-title">Recent Orders</span>
                  <span className="panel-link" onClick={() => setActiveSection('orders')}>View all</span>
                </div>
                <div className="table-responsive">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Order #</th>
                        <th>Customer</th>
                        <th>Total</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {adminData.orders.slice(0, 5).map((order, idx) => (
                        <tr key={order.id || idx}>
                          <td><strong>{order.order_number || `#${idx + 1}`}</strong></td>
                          <td>{order.customer_name || 'Guest'}</td>
                          <td>{parseFloat(order.total_amount || 0).toFixed(2)} Birr</td>
                          <td><span className={statusBadgeClass(order.status)}>{order.status || 'pending'}</span></td>
                        </tr>
                      ))}
                      {adminData.orders.length === 0 && (
                        <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No orders yet</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ORDERS */}
          {activeSection === 'orders' && (
            <div>
              <div className="filter-bar">
                <div className="status-tabs">
                  {['all', 'pending', 'preparing', 'on_the_way', 'delivered', 'cancelled'].map(s => (
                    <button
                      key={s}
                      className={`status-tab-btn${orderFilter === s ? ' active' : ''}`}
                      onClick={() => setOrderFilter(s)}
                    >
                      {s === 'all' ? 'All' : s.replace('_', ' ')}
                      <span style={{ marginLeft: 4, opacity: 0.7 }}>
                        ({s === 'all' ? adminData.orders.length : adminData.orders.filter(o => o.status === s).length})
                      </span>
                    </button>
                  ))}
                </div>
                <div className="search-input-wrap">
                  <i className="fa-solid fa-magnifying-glass"></i>
                  <input
                    type="text"
                    placeholder="Search by order # or customer..."
                    value={orderSearch}
                    onChange={e => setOrderSearch(e.target.value)}
                  />
                </div>
              </div>

              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order # / Time</th>
                      <th>Customer</th>
                      <th>Address</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((order, idx) => (
                      <tr key={order.id || idx}>
                        <td>
                          <strong>{order.order_number || `#${idx + 1}`}</strong>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 2 }}>
                            {order.created_at ? new Date(order.created_at).toLocaleString() : ''}
                          </div>
                        </td>
                        <td>
                          <strong>{order.customer_name || 'Guest'}</strong>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{order.contact_phone || ''}</div>
                        </td>
                        <td style={{ maxWidth: 160, fontSize: '0.84rem' }}>{order.delivery_address || '-'}</td>
                        <td style={{ fontSize: '0.84rem' }}>
                          {Array.isArray(order.items) ? order.items.map(i => i.item_name).join(', ') : '-'}
                        </td>
                        <td><strong>{parseFloat(order.total_amount || 0).toFixed(2)} Birr</strong></td>
                        <td>
                          <select
                            className="status-dropdown"
                            value={order.status || 'pending'}
                            onChange={e => handleStatusChange(order.id, e.target.value)}
                          >
                            {['pending', 'preparing', 'on_the_way', 'delivered', 'cancelled'].map(s => (
                              <option key={s} value={s}>{s.replace('_', ' ')}</option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <button className="btn-icon-action" onClick={() => setOrderDetailModal(order)} title="View receipt">
                            <i className="fa-solid fa-eye"></i>
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredOrders.length === 0 && (
                      <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>No orders found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MENU */}
          {activeSection === 'menu' && (
            <div>
              <div className="filter-bar">
                <div className="search-input-wrap">
                  <i className="fa-solid fa-magnifying-glass"></i>
                  <input
                    type="text"
                    placeholder="Search menu items..."
                    value={menuSearch}
                    onChange={e => setMenuSearch(e.target.value)}
                  />
                </div>
              </div>

              {filteredMenu.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)', background: '#fff', borderRadius: 'var(--radius-md)', border: '1px dashed var(--border-light)' }}>
                  <i className="fa-solid fa-utensils" style={{ fontSize: '3rem', marginBottom: 16, color: 'var(--border-light)' }}></i>
                  <h3>No menu items yet</h3>
                  <p style={{ marginBottom: 20 }}>Add your first dish to get started.</p>
                  <button className="btn-admin-action btn-primary-admin" onClick={() => openDishModal()}>
                    <i className="fa-solid fa-plus"></i> Add First Dish
                  </button>
                </div>
              ) : (
                <div className="menu-grid-admin">
                  {filteredMenu.map((dish, idx) => (
                    <div key={dish.id || idx} className="menu-card-admin">
                      <div className="menu-card-img-wrap">
                        <img
                          src={dish.image || 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=400&q=80'}
                          alt={dish.name}
                          className="menu-card-img"
                        />
                        <span className="menu-category-tag">{dish.category || 'Habesha'}</span>
                        <span className="menu-price-tag">{parseFloat(dish.price || 0).toFixed(2)} Birr</span>
                      </div>
                      <div className="menu-card-body">
                        <h3 className="menu-card-title">{dish.name}</h3>
                        <p className="menu-card-desc">{dish.description || 'No description.'}</p>
                        <div className="menu-card-actions">
                          <label className="switch-label">
                            <input
                              type="checkbox"
                              className="switch-input"
                              checked={dish.is_available == 1}
                              onChange={e => handleToggleDish(dish.id, e.target.checked)}
                            />
                            {dish.is_available == 1 ? 'Available' : 'Hidden'}
                          </label>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button className="btn-icon-action" onClick={() => openDishModal(dish)} title="Edit">
                              <i className="fa-solid fa-pen"></i>
                            </button>
                            <button className="btn-icon-action btn-icon-delete" onClick={() => handleDeleteDish(dish.id)} title="Delete">
                              <i className="fa-solid fa-trash"></i>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* CUSTOMERS */}
          {activeSection === 'customers' && (
            <div>
              <div className="filter-bar">
                <span style={{ fontWeight: 700 }}>{filteredCustomers.length} Customers</span>
                <div className="search-input-wrap">
                  <i className="fa-solid fa-magnifying-glass"></i>
                  <input
                    type="text"
                    placeholder="Search customers..."
                    value={customerSearch}
                    onChange={e => setCustomerSearch(e.target.value)}
                  />
                </div>
              </div>
              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>City</th>
                      <th>Orders</th>
                      <th>Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCustomers.map((c, idx) => (
                      <tr key={c.id || idx}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ width: 36, height: 36, background: 'var(--primary-light)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'var(--primary)', fontSize: '0.9rem' }}>
                              {(c.name || 'U')[0].toUpperCase()}
                            </div>
                            {c.name || 'Unknown'}
                          </div>
                        </td>
                        <td>{c.email || '-'}</td>
                        <td>{c.phone || '-'}</td>
                        <td>{c.city || '-'}</td>
                        <td>{c.order_count || 0}</td>
                        <td>{c.created_at ? new Date(c.created_at).toLocaleDateString() : '-'}</td>
                      </tr>
                    ))}
                    {filteredCustomers.length === 0 && (
                      <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>No customers found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Add/Edit Dish Modal */}
      {dishModalOpen && (
        <div
          className="admin-modal-overlay active"
          onClick={e => { if (e.target === e.currentTarget) setDishModalOpen(false) }}
        >
          <div className="admin-modal">
            <div className="modal-header" style={{ padding: '20px 28px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontWeight: 800 }}>{editingDish ? 'Edit Dish' : 'Add New Dish'}</h3>
              <button className="btn-icon-action" onClick={() => setDishModalOpen(false)}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
            <form onSubmit={handleSaveDish} style={{ padding: 28 }}>
              {[
                { label: 'Dish Name', key: 'name', type: 'text', required: true },
                { label: 'Price (Birr)', key: 'price', type: 'number', required: true },
                { label: 'Image URL', key: 'image', type: 'url' },
              ].map(f => (
                <div key={f.key} style={{ marginBottom: 18 }}>
                  <label style={{ display: 'block', fontWeight: 700, marginBottom: 6, fontSize: '0.88rem' }}>{f.label}</label>
                  <input
                    type={f.type}
                    value={dishForm[f.key]}
                    onChange={e => setDishForm(d => ({ ...d, [f.key]: e.target.value }))}
                    required={f.required}
                    style={{ width: '100%', padding: '10px 14px', border: '1.5px solid var(--border-light)', borderRadius: 'var(--radius-sm)', outline: 'none', fontSize: '0.9rem' }}
                  />
                </div>
              ))}
              <div style={{ marginBottom: 18 }}>
                <label style={{ display: 'block', fontWeight: 700, marginBottom: 6, fontSize: '0.88rem' }}>Category</label>
                <select
                  value={dishForm.category}
                  onChange={e => setDishForm(d => ({ ...d, category: e.target.value }))}
                  style={{ width: '100%', padding: '10px 14px', border: '1.5px solid var(--border-light)', borderRadius: 'var(--radius-sm)', outline: 'none', fontSize: '0.9rem' }}
                >
                  {['Habesha', 'Mediterranean', 'Italian', 'Asian', 'American', 'Mexican', 'Healthy', 'Desserts'].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div style={{ marginBottom: 18 }}>
                <label style={{ display: 'block', fontWeight: 700, marginBottom: 6, fontSize: '0.88rem' }}>Description</label>
                <textarea
                  value={dishForm.description}
                  onChange={e => setDishForm(d => ({ ...d, description: e.target.value }))}
                  rows={3}
                  style={{ width: '100%', padding: '10px 14px', border: '1.5px solid var(--border-light)', borderRadius: 'var(--radius-sm)', outline: 'none', fontSize: '0.9rem', resize: 'vertical' }}
                />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button type="button" className="btn-admin-action btn-refresh" style={{ flex: 1 }} onClick={() => setDishModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-admin-action btn-primary-admin" style={{ flex: 1 }}>
                  {editingDish ? 'Save Changes' : 'Add Dish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {orderDetailModal && (
        <div
          className="admin-modal-overlay active"
          onClick={e => { if (e.target === e.currentTarget) setOrderDetailModal(null) }}
        >
          <div className="admin-modal" style={{ maxWidth: 500 }}>
            <div style={{ padding: '20px 28px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontWeight: 800 }}>Order Receipt #{orderDetailModal.order_number}</h3>
              <button className="btn-icon-action" onClick={() => setOrderDetailModal(null)}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
            <div style={{ padding: 28 }}>
              <p><strong>Customer:</strong> {orderDetailModal.customer_name}</p>
              <p><strong>Phone:</strong> {orderDetailModal.contact_phone || '-'}</p>
              <p><strong>Address:</strong> {orderDetailModal.delivery_address || '-'}</p>
              <p><strong>Status:</strong> <span className={statusBadgeClass(orderDetailModal.status)}>{orderDetailModal.status}</span></p>
              <hr style={{ margin: '16px 0', borderColor: 'var(--border-light)' }} />
              {Array.isArray(orderDetailModal.items) && orderDetailModal.items.map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-light)', fontSize: '0.9rem' }}>
                  <span>{item.item_name} × {item.quantity}</span>
                  <strong>{parseFloat(item.subtotal || 0).toFixed(2)} Birr</strong>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16, fontSize: '1.1rem', fontWeight: 800 }}>
                <span>Total</span>
                <span style={{ color: 'var(--primary)' }}>{parseFloat(orderDetailModal.total_amount || 0).toFixed(2)} Birr</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
