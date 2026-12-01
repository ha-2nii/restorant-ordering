import React from 'react'

const CITIES = [
  'Addis Ababa, Ethiopia',
  'Dire Dawa, Ethiopia',
  'Hawassa, Ethiopia',
  'Bahir Dar, Ethiopia',
]

export default function LocationModal({ isOpen, currentCity, onClose, onSelect }) {
  if (!isOpen) return null

  return (
    <div
      className={`modal-overlay${isOpen ? ' open' : ''}`}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="modal-card" style={{ maxWidth: '440px' }}>
        <div className="modal-content">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Select Delivery City</h3>
            <button className="btn-close-drawer" onClick={onClose}>
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '18px' }}>
            Choose your delivery zone for accurate local restaurant menus.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
            {CITIES.map(city => (
              <button
                key={city}
                onClick={() => onSelect(city)}
                style={{
                  padding: '12px',
                  border: `1.5px solid ${city === currentCity ? 'var(--primary)' : 'var(--border-light)'}`,
                  borderRadius: '10px',
                  textAlign: 'left',
                  fontWeight: 700,
                  background: city === currentCity ? 'var(--primary-light)' : 'var(--bg-body)',
                  cursor: 'pointer',
                  color: city === currentCity ? 'var(--primary)' : 'var(--text-main)',
                }}
              >
                📍 {city}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
