import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useOrders } from '../hooks/useOrders.js'
import '../styles/profile.css'

const STATUS_COLORS = {
  pending: '#f59e0b',
  preparing: '#3b82f6',
  on_the_way: '#8b5cf6',
  delivered: '#10b981',
  cancelled: '#ef4444',
}

export default function ProfilePage() {
  const navigate = useNavigate()
  const { user, loadMe, profileStats } = useAuth()
  const { orders, loading: ordersLoading } = useOrders(user?.id, user?.name)
  const [activeTab, setActiveTab] = useState('overview')
  const [orderFilter, setOrderFilter] = useState('all')
  const [trackStep, setTrackStep] = useState(0)

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }
    loadMe()
  }, [user])

  // Simulate live tracking
  useEffect(() => {
    if (activeTab !== 'overview') return
    if (trackStep >= 3) return
    const timer = setTimeout(() => setTrackStep(s => s + 1), 3000)
    return () => clearTimeout(timer)
  }, [activeTab, trackStep])

  if (!user) return null

  const userInitial = user.name?.[0]?.toUpperCase() || 'U'
  const memberSince = new Date().getFullYear()

  const filteredOrders = orderFilter === 'all'
    ? orders
    : orders.filter(o => o.status === orderFilter)

  const trackSteps = [
    { icon: 'fa-clipboard-check', label: 'Order Placed', sub: 'Confirmed' },
    { icon: 'fa-fire-burner', label: 'Preparing', sub: 'In Kitchen' },
    { icon: 'fa-motorcycle', label: 'On the Way', sub: 'Rider Assigned' },
    { icon: 'fa-house', label: 'Delivered', sub: 'Enjoy!' },
  ]

  return (
    <div className="profile-page-wrapper">
      <div className="container">
        {/* Breadcrumb */}
        <nav className="breadcrumb-nav">
          <Link to="/">Home</Link>
          <i className="fa-solid fa-chevron-right" style={{ fontSize: '0.7rem' }}></i>
          <span>My Profile</span>
        </nav>

        {/* Profile Hero Card */}
        <div className="profile-hero-card">
          <div className="profile-cover">
            <div className="profile-cover-pattern"></div>
          </div>
          <div className="profile-header-content">
            <div className="profile-avatar-wrap">
              <div className="profile-avatar-box">
                <div
                  className="profile-avatar-img"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'var(--primary)',
                    color: 'white',
                    fontSize: '2.5rem',
                    fontWeight: 800,
                  }}
                >
                  {userInitial}
                </div>
                <button className="avatar-edit-badge" title="Edit photo">
                  <i className="fa-solid fa-camera"></i>
                </button>
              </div>
              <div className="profile-identity">
                <h1>
                  {user.name || 'Guest User'}
                  <i className="fa-solid fa-circle-check" style={{ color: '#3b82f6', fontSize: '1.2rem' }}></i>
                </h1>
                <p>
                  <span><i className="fa-solid fa-envelope"></i> {user.email}</span>
                  {user.city && <span><i className="fa-solid fa-location-dot"></i> {user.city}</span>}
                  {user.phone && <span><i className="fa-solid fa-phone"></i> {user.phone}</span>}
                </p>
                <span className="member-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'var(--primary-light)', color: 'var(--primary)', fontSize: '0.78rem', padding: '3px 10px', borderRadius: 999, fontWeight: 700, marginTop: 6 }}>
                  <i className="fa-solid fa-star"></i> Member since {memberSince}
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn-primary" style={{ padding: '10px 20px', fontSize: '0.9rem' }}>
                <i className="fa-solid fa-pen"></i> Edit Profile
              </button>
              <Link to="/#explore" className="btn-secondary" style={{ padding: '10px 20px', fontSize: '0.9rem' }}>
                <i className="fa-solid fa-utensils"></i> Order Again
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div style={{ display: 'flex', gap: 24, padding: '20px 32px 24px', borderTop: '1px solid var(--border-light)', flexWrap: 'wrap' }}>
            {[
              { label: 'Total Orders', value: profileStats?.completed_orders ?? orders.length, icon: 'fa-bag-shopping' },
              { label: 'Addresses Saved', value: profileStats?.saved_addresses ?? 2, icon: 'fa-location-dot' },
              { label: 'Favorite Dishes', value: profileStats?.favorite_dishes ?? 5, icon: 'fa-heart' },
            ].map(stat => (
              <div key={stat.label} style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1, minWidth: 160 }}>
                <div style={{ width: 48, height: 48, background: 'var(--primary-light)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', fontSize: '1.2rem' }}>
                  <i className={`fa-solid ${stat.icon}`}></i>
                </div>
                <div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-main)' }}>{stat.value}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>{stat.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tab Navigation */}
        <div style={{ display: 'flex', gap: 4, background: 'var(--bg-surface)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: 6, marginBottom: 24, overflowX: 'auto' }}>
          {[
            { key: 'overview', label: 'Overview', icon: 'fa-house' },
            { key: 'orders', label: 'Order History', icon: 'fa-clock-rotate-left' },
            { key: 'addresses', label: 'Saved Addresses', icon: 'fa-location-dot' },
            { key: 'rewards', label: 'Rewards', icon: 'fa-gift' },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                flex: 1,
                padding: '10px 16px',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                background: activeTab === tab.key ? 'var(--primary)' : 'transparent',
                color: activeTab === tab.key ? 'white' : 'var(--text-muted)',
                fontWeight: 700,
                fontSize: '0.9rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                whiteSpace: 'nowrap',
              }}
            >
              <i className={`fa-solid ${tab.icon}`}></i> {tab.label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div>
            {/* Live Tracking Card */}
            <div style={{ background: '#11332a', color: 'white', borderRadius: 'var(--radius-xl)', padding: 32, marginBottom: 24 }}>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 6 }}>Live Order Tracking</h3>
              <p style={{ color: 'rgba(255,255,255,0.7)', marginBottom: 28 }}>Simulated live delivery progress</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative' }}>
                <div style={{ position: 'absolute', top: 20, left: 20, right: 20, height: 2, background: 'rgba(255,255,255,0.2)' }}></div>
                {trackSteps.map((step, i) => (
                  <div key={i} style={{ textAlign: 'center', zIndex: 2, flex: 1 }}>
                    <div style={{
                      width: 42, height: 42, borderRadius: '50%', margin: '0 auto 10px',
                      background: i < trackStep ? '#22c55e' : i === trackStep ? 'var(--accent)' : 'rgba(255,255,255,0.15)',
                      border: `2px solid ${i === trackStep ? 'white' : 'rgba(255,255,255,0.3)'}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', color: 'white',
                      boxShadow: i === trackStep ? '0 0 16px rgba(242, 84, 48, 0.6)' : 'none',
                    }}>
                      <i className={`fa-solid ${step.icon}`}></i>
                    </div>
                    <strong style={{ display: 'block', fontSize: '0.82rem' }}>{step.label}</strong>
                    <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.65)' }}>{step.sub}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div>
            {/* Filter tabs */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
              {['all', 'pending', 'preparing', 'delivered', 'cancelled'].map(f => (
                <button
                  key={f}
                  onClick={() => setOrderFilter(f)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 'var(--radius-full)',
                    border: `1px solid ${orderFilter === f ? 'var(--primary)' : 'var(--border-light)'}`,
                    background: orderFilter === f ? 'var(--primary)' : 'var(--bg-surface)',
                    color: orderFilter === f ? 'white' : 'var(--text-muted)',
                    fontWeight: 700,
                    fontSize: '0.86rem',
                    cursor: 'pointer',
                    textTransform: 'capitalize',
                  }}
                >
                  {f === 'all' ? 'All Orders' : f.replace('_', ' ')}
                </button>
              ))}
            </div>

            {ordersLoading ? (
              <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                <i className="fa-solid fa-spinner fa-spin"></i> Loading orders...
              </div>
            ) : filteredOrders.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)', background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
                <i className="fa-solid fa-bag-shopping" style={{ fontSize: '3rem', marginBottom: 16, color: 'var(--border-light)' }}></i>
                <h3>No orders found</h3>
                <p>Your order history will appear here.</p>
                <Link to="/#explore" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'var(--primary)', color: 'white', padding: '10px 24px', borderRadius: 999, marginTop: 16, fontWeight: 700, textDecoration: 'none' }}>
                  Browse Menu
                </Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {filteredOrders.map((order, idx) => (
                  <div key={order.id || idx} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: 20 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '1rem', marginBottom: 4 }}>
                          Order #{order.order_number || `ORD-${idx + 1}`}
                        </div>
                        <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                          {order.created_at ? new Date(order.created_at).toLocaleDateString() : 'Recent'}
                          {' • '}
                          {Array.isArray(order.items) ? `${order.items.length} item(s)` : ''}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--primary)' }}>
                          {parseFloat(order.total_amount || 0).toFixed(2)} Birr
                        </span>
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: 999,
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          background: `${STATUS_COLORS[order.status] || '#6b7280'}22`,
                          color: STATUS_COLORS[order.status] || '#6b7280',
                          textTransform: 'capitalize',
                        }}>
                          {(order.status || 'pending').replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                    {Array.isArray(order.items) && order.items.length > 0 && (
                      <div style={{ marginTop: 12, fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                        {order.items.map((item, i) => (
                          <span key={i}>{item.item_name}{i < order.items.length - 1 ? ', ' : ''}</span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Addresses Tab */}
        {activeTab === 'addresses' && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
              {[
                { label: 'Home', address: 'Bole Sub-city, Addis Ababa, Ethiopia', icon: 'fa-house' },
                { label: 'Work', address: 'Kazanchis, Addis Ababa, Ethiopia', icon: 'fa-briefcase' },
              ].map(addr => (
                <div key={addr.label} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    <div style={{ width: 40, height: 40, background: 'var(--primary-light)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                      <i className={`fa-solid ${addr.icon}`}></i>
                    </div>
                    <strong>{addr.label}</strong>
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{addr.address}</p>
                </div>
              ))}
              <button style={{ background: 'var(--bg-surface)', border: '2px dashed var(--border-light)', borderRadius: 'var(--radius-md)', padding: 20, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, color: 'var(--text-muted)', fontWeight: 700 }}>
                <i className="fa-solid fa-plus"></i> Add New Address
              </button>
            </div>
          </div>
        )}

        {/* Rewards Tab */}
        {activeTab === 'rewards' && (
          <div>
            <div style={{ background: 'linear-gradient(135deg, var(--primary), #1e5e4e)', color: 'white', borderRadius: 'var(--radius-xl)', padding: 32, marginBottom: 24 }}>
              <div style={{ fontSize: '0.84rem', opacity: 0.75, marginBottom: 8 }}>Your Points Balance</div>
              <div style={{ fontSize: '3rem', fontWeight: 800, marginBottom: 4 }}>2,450 pts</div>
              <div style={{ fontSize: '0.88rem', opacity: 0.8 }}>Gold Member · Next tier: 5,000 pts</div>
            </div>
            <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: 24 }}>
              <h3 style={{ fontWeight: 800, marginBottom: 16 }}>How to Earn Points</h3>
              {[
                { action: 'Place an order', pts: '+10 pts' },
                { action: 'Write a review', pts: '+5 pts' },
                { action: 'Refer a friend', pts: '+50 pts' },
              ].map(r => (
                <div key={r.action} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border-light)', fontSize: '0.9rem' }}>
                  <span>{r.action}</span>
                  <strong style={{ color: 'var(--primary)' }}>{r.pts}</strong>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
