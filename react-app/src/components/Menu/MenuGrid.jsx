import React, { useState } from 'react'
import FoodCard from './FoodCard.jsx'
import { Link } from 'react-router-dom'

const FILTER_TABS = [
  { key: 'all', label: 'All Dishes' },
  { key: 'Mediterranean', label: 'Mediterranean' },
  { key: 'Italian', label: 'Italian' },
  { key: 'Asian', label: 'Asian' },
  { key: 'American', label: 'American' },
  { key: 'Mexican', label: 'Mexican' },
  { key: 'Healthy', label: 'Healthy' },
  { key: 'Desserts', label: 'Desserts' },
  { key: 'Habesha', label: 'Habesha Specials' },
]

export default function MenuGrid({ menuData, onQuickAdd, onCustomize }) {
  const [activeFilter, setActiveFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  let filtered = [...menuData]

  if (activeFilter !== 'all') {
    filtered = filtered.filter(
      item => item.cuisine.toLowerCase() === activeFilter.toLowerCase()
    )
  }

  if (searchQuery) {
    const q = searchQuery.toLowerCase()
    filtered = filtered.filter(
      item =>
        item.name.toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q) ||
        item.cuisine.toLowerCase().includes(q)
    )
  }

  function resetFilters() {
    setActiveFilter('all')
    setSearchQuery('')
  }

  return (
    <section className="explore-menu-section" id="explore">
      <div className="container">
        <div className="section-header-row">
          <div>
            <h2 className="section-title">Browse Full <span>Food Lists</span></h2>
            <p className="section-subtitle">Hand-crafted culinary creations prepared to perfection upon your order.</p>
          </div>
        </div>

        <div className="menu-filter-toolbar">
          <div className="menu-category-tabs">
            {FILTER_TABS.map(tab => (
              <button
                key={tab.key}
                className={`cat-tab-btn${activeFilter === tab.key ? ' active' : ''}`}
                onClick={() => setActiveFilter(tab.key)}
                data-filter={tab.key}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="menu-search-wrapper">
            <i className="fa-solid fa-magnifying-glass"></i>
            <input
              type="text"
              placeholder="Search dishes, ingredients..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="menu-food-grid">
          {menuData.length === 0 ? (
            <div style={{
              gridColumn: '1 / -1',
              textAlign: 'center',
              padding: '60px 20px',
              color: 'var(--text-muted)',
              background: '#fff',
              borderRadius: 'var(--radius-md)',
              border: '1px dashed var(--border-light)',
              margin: '20px 0',
            }}>
              <i className="fa-solid fa-utensils" style={{ fontSize: '2.8rem', color: 'var(--border-light)', marginBottom: 16 }}></i>
              <h3 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: 8 }}>No dishes on the menu yet</h3>
              <p style={{ maxWidth: 480, margin: '0 auto 20px', fontSize: '0.92rem' }}>
                You can add and manage your custom dishes, prices, and categories anytime from the Admin Portal.
              </p>
              <Link
                to="/admin"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  background: 'var(--primary)',
                  color: 'white',
                  padding: '11px 24px',
                  borderRadius: 999,
                  textDecoration: 'none',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                }}
              >
                <i className="fa-solid fa-plus-circle"></i>
                <span>Add Dishes in Admin Portal</span>
              </Link>
            </div>
          ) : filtered.length === 0 ? (
            <div style={{
              gridColumn: '1/-1',
              textAlign: 'center',
              padding: '64px 20px',
              color: 'var(--text-muted)',
            }}>
              <i className="fa-solid fa-bowl-rice" style={{ fontSize: '3rem', color: 'var(--border-light)', marginBottom: 16 }}></i>
              <h4 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: 8 }}>No dishes found</h4>
              <p>Try a different cuisine filter or search term.</p>
              <button
                onClick={resetFilters}
                style={{
                  marginTop: 16,
                  background: 'var(--primary)',
                  color: 'white',
                  padding: '10px 24px',
                  borderRadius: 999,
                  border: 'none',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            filtered.map(dish => (
              <FoodCard
                key={dish.id}
                dish={dish}
                onQuickAdd={onQuickAdd}
                onCustomize={onCustomize}
              />
            ))
          )}
        </div>
      </div>
    </section>
  )
}
