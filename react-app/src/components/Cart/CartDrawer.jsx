import React, { useState, useEffect } from 'react'
import { useCart } from '../../context/CartContext.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import CartItem from './CartItem.jsx'
import { createOrder } from '../../api/ordersApi.js'

export default function CartDrawer({ isOpen, onClose }) {
  const {
    items,
    totalCount,
    subtotal,
    deliveryFee,
    discount,
    total,
    appliedPromo,
    removeItem,
    updateQuantity,
    clearCart,
    applyPromo,
  } = useCart()
  const { user } = useAuth()
  const { showToast } = useToast()

  const [promoInput, setPromoInput] = useState('')
  const [isCheckingOut, setCheckingOut] = useState(false)

  useEffect(() => {
    if (isOpen) {
      document.body.classList.add('modal-open')
    } else {
      document.body.classList.remove('modal-open')
    }
    return () => document.body.classList.remove('modal-open')
  }, [isOpen])

  function handleApplyPromo() {
    const result = applyPromo(promoInput)
    if (result.ok) {
      showToast(`🎉 ${result.message}`, 'success')
      setPromoInput('')
    } else {
      showToast(result.message, 'error')
    }
  }

  async function handleCheckout() {
    if (items.length === 0) return
    setCheckingOut(true)

    const orderPayload = {
      user_id: user?.id || null,
      customer_name: user?.name || 'Guest Customer',
      customer_email: user?.email || 'guest@habeshabites.com',
      customer_phone: user?.phone || '+251 91 123 4567',
      delivery_address: localStorage.getItem('habeshabites_delivery_city') || 'Addis Ababa, Ethiopia',
      items: items.map(i => ({
        menu_item_id: i.dishId,
        item_name: i.name,
        quantity: i.quantity,
        unit_price: i.unitPrice,
        total_price: i.unitPrice * i.quantity,
        spice_level: i.spice,
        notes: i.notes || (i.addons?.length ? i.addons.map(a => a.name).join(', ') : ''),
      })),
      subtotal,
      discount_amount: discount,
      delivery_fee: deliveryFee,
      total_amount: total,
      payment_method: 'telebirr',
      order_notes: appliedPromo ? `Promo: ${appliedPromo.code}` : '',
    }

    let orderNumber = `ET-${Math.floor(1000 + Math.random() * 9000)}`

    try {
      const data = await createOrder(orderPayload)
      if (data?.order_number) orderNumber = data.order_number
    } catch (_) {}

    // Mirror to localStorage admin orders
    try {
      const existing = JSON.parse(localStorage.getItem('habeshabites_admin_orders') || '[]')
      existing.unshift({
        id: Date.now(),
        order_number: orderNumber,
        total_amount: total,
        customer_name: user?.name || 'Guest Customer',
        contact_phone: user?.phone || '+251 91 123 4567',
        delivery_address: user?.city || 'Addis Ababa, Ethiopia',
        status: 'pending',
        created_at: new Date().toISOString(),
        items: items.map(i => ({
          item_name: i.name,
          unit_price: i.unitPrice,
          quantity: i.quantity,
          subtotal: i.unitPrice * i.quantity,
        })),
      })
      localStorage.setItem('habeshabites_admin_orders', JSON.stringify(existing))
    } catch (_) {}

    showToast(`🎉 Order placed! Order #${orderNumber}`, 'success')
    clearCart()
    setCheckingOut(false)
    onClose()
  }

  return (
    <div
      className={`cart-drawer-overlay${isOpen ? ' open' : ''}`}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <aside className="cart-drawer" aria-label="Shopping Cart">
        <div className="cart-header">
          <h3>
            Your Order{' '}
            <span style={{ color: 'var(--text-muted)', fontSize: '1rem', fontWeight: 500 }}>
              ({totalCount} item{totalCount !== 1 ? 's' : ''})
            </span>
          </h3>
          <button className="btn-close-drawer" onClick={onClose} aria-label="Close cart">
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div className="cart-items-body">
          {items.length === 0 ? (
            <div className="cart-empty-state">
              <i className="fa-solid fa-basket-shopping"></i>
              <h4>Your basket is empty</h4>
              <p>Explore our delicious menu items and add your favorites!</p>
            </div>
          ) : (
            items.map(item => (
              <CartItem
                key={item.uniqueId}
                item={item}
                onUpdateQty={updateQuantity}
                onRemove={removeItem}
              />
            ))
          )}
        </div>

        <div className="cart-footer-summary">
          {/* Promo Code */}
          <div className="promo-input-row">
            <input
              type="text"
              placeholder="Enter promo code (e.g. WELCOME20)"
              value={promoInput}
              onChange={e => setPromoInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleApplyPromo() }}
            />
            <button className="btn-apply-promo" onClick={handleApplyPromo}>Apply</button>
          </div>

          <div className="summary-line">
            <span>Subtotal</span>
            <strong>{subtotal.toFixed(2)} Birr</strong>
          </div>

          {discount > 0 && (
            <div className="summary-line" style={{ color: 'var(--accent)' }}>
              <span>Promo Discount{appliedPromo ? ` (${appliedPromo.code})` : ''}</span>
              <strong>-{discount.toFixed(2)} Birr</strong>
            </div>
          )}

          <div className="summary-line">
            <span>Delivery Fee</span>
            <strong>{deliveryFee === 0 && subtotal > 0 ? 'FREE' : `${deliveryFee.toFixed(2)} Birr`}</strong>
          </div>

          <div className="summary-line total-line">
            <span>Total</span>
            <strong>{total.toFixed(2)} Birr</strong>
          </div>

          <button
            className="btn-checkout-now"
            onClick={handleCheckout}
            disabled={items.length === 0 || isCheckingOut}
          >
            {isCheckingOut ? (
              <>
                <i className="fa-solid fa-spinner fa-spin"></i> Processing Order...
              </>
            ) : (
              <>
                Proceed to Checkout <i className="fa-solid fa-arrow-right"></i>
              </>
            )}
          </button>
        </div>
      </aside>
    </div>
  )
}
