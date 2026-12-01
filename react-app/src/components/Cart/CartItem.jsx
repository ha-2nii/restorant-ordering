import React from 'react'

export default function CartItem({ item, onUpdateQty, onRemove }) {
  const linePrice = (item.unitPrice * item.quantity).toFixed(2)

  let meta = `Spice: ${item.spice}`
  if (item.addons && item.addons.length > 0) {
    meta += ` • ${item.addons.map(a => a.name).join(', ')}`
  }
  if (item.notes) {
    meta += ` • "${item.notes}"`
  }

  return (
    <div className="cart-item-row" data-uid={item.uniqueId}>
      <img src={item.image} alt={item.name} className="cart-item-thumb" />
      <div className="cart-item-details">
        <h4>{item.name}</h4>
        <p className="cart-item-meta">{meta}</p>
        <div className="cart-item-qty">
          <button className="qty-btn" onClick={() => onUpdateQty(item.uniqueId, -1)}>
            <i className="fa-solid fa-minus"></i>
          </button>
          <span>{item.quantity}</span>
          <button className="qty-btn" onClick={() => onUpdateQty(item.uniqueId, 1)}>
            <i className="fa-solid fa-plus"></i>
          </button>
          <button
            className="qty-btn"
            onClick={() => onRemove(item.uniqueId)}
            title="Remove item"
            style={{ marginLeft: 4, color: 'var(--accent)' }}
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>
      </div>
      <span className="cart-item-price">{linePrice} Birr</span>
    </div>
  )
}
