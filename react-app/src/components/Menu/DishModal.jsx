import React, { useState, useEffect } from 'react'

export default function DishModal({ dish, onClose, onConfirm }) {
  const [qty, setQty] = useState(1)
  const [spice, setSpice] = useState('Mild')
  const [selectedAddons, setSelectedAddons] = useState([])
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (dish) {
      setQty(1)
      setSpice(dish.isSpicy ? 'Medium Warm' : 'Mild')
      setSelectedAddons([])
      setNotes('')
    }
  }, [dish])

  if (!dish) return null

  const addonsTotal = selectedAddons.reduce((s, a) => s + a.price, 0)
  const lineTotal = (dish.price + addonsTotal) * qty

  function toggleAddon(addon) {
    setSelectedAddons(prev => {
      const exists = prev.find(a => a.name === addon.name)
      return exists ? prev.filter(a => a.name !== addon.name) : [...prev, addon]
    })
  }

  function handleConfirm() {
    onConfirm({
      uniqueId: `${dish.id}-${Date.now()}`,
      dishId: dish.id,
      name: dish.name,
      image: dish.image,
      unitPrice: dish.price + addonsTotal,
      quantity: qty,
      spice,
      addons: selectedAddons,
      notes,
    })
    onClose()
  }

  return (
    <div
      className="modal-overlay open"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="modal-card">
        <div className="modal-media-header">
          <img src={dish.image} alt={dish.name} className="modal-dish-img" />
          <button className="modal-close-btn" onClick={onClose}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>
        <div className="modal-content">
          <h3 className="modal-dish-title">{dish.name}</h3>
          <p className="modal-dish-desc">{dish.description}</p>

          {/* Spice Level */}
          <div className="custom-option-group">
            <h5>Choose Spice Level</h5>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {['Mild', 'Medium Warm', 'Extra Hot'].map(level => (
                <label
                  key={level}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.88rem', cursor: 'pointer' }}
                >
                  <input
                    type="radio"
                    name="modalSpice"
                    value={level}
                    checked={spice === level}
                    onChange={() => setSpice(level)}
                  />
                  {level === 'Medium Warm' ? 'Medium Warm 🔥' : level === 'Extra Hot' ? 'Extra Hot 🔥🔥' : level}
                </label>
              ))}
            </div>
          </div>

          {/* Add-ons */}
          <div className="custom-option-group">
            <h5>Add-Ons & Extras</h5>
            <div className="addons-list">
              {dish.addons && dish.addons.length > 0 ? (
                dish.addons.map((addon, idx) => (
                  <label key={idx} className="addon-row">
                    <div className="addon-label">
                      <input
                        type="checkbox"
                        checked={selectedAddons.some(a => a.name === addon.name)}
                        onChange={() => toggleAddon(addon)}
                      />
                      <span>{addon.name}</span>
                    </div>
                    <span className="addon-price">
                      {addon.price > 0 ? `+${addon.price.toFixed(2)} Birr` : 'Free'}
                    </span>
                  </label>
                ))
              ) : (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  No extra add-ons for this dish.
                </p>
              )}
            </div>
          </div>

          {/* Special Notes */}
          <div className="custom-option-group">
            <h5>Special Kitchen Notes</h5>
            <input
              type="text"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="e.g. Extra sauce on side, no onions..."
              style={{
                width: '100%',
                padding: '10px 14px',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-sm)',
                outline: 'none',
              }}
            />
          </div>

          {/* Actions */}
          <div className="modal-actions-bar">
            <div className="modal-qty-ctrl">
              <button
                className="qty-btn"
                onClick={() => setQty(q => Math.max(1, q - 1))}
              >
                <i className="fa-solid fa-minus"></i>
              </button>
              <strong>{qty}</strong>
              <button
                className="qty-btn"
                onClick={() => setQty(q => Math.min(20, q + 1))}
              >
                <i className="fa-solid fa-plus"></i>
              </button>
            </div>
            <button className="btn-confirm-add" onClick={handleConfirm}>
              <span>Add to Order</span>
              <strong>{lineTotal.toFixed(2)} Birr</strong>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
