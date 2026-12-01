import React, { createContext, useContext, useReducer, useEffect, useMemo } from 'react'

const CartContext = createContext(null)

const PROMO_CODES = {
  WELCOME20: { pct: 20, label: '20% welcome discount' },
  FREESHIP: { pct: 0, label: 'Free delivery unlocked' },
  WEEKEND30: { pct: 30, label: '30% weekend deal' },
  HABESHA20: { pct: 20, label: '20% Habesha special' },
  FEAST10: { pct: 10, label: '10% feast deal' },
}

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM':
      return { ...state, items: [...state.items, action.item] }
    case 'QUICK_ADD': {
      const { dish } = action
      const existing = state.items.find(
        i => i.dishId === dish.id && i.addons.length === 0 && !i.notes
      )
      if (existing) {
        return {
          ...state,
          items: state.items.map(i =>
            i.uniqueId === existing.uniqueId ? { ...i, quantity: i.quantity + 1 } : i
          ),
        }
      }
      return {
        ...state,
        items: [
          ...state.items,
          {
            uniqueId: `${dish.id}-${Date.now()}`,
            dishId: dish.id,
            name: dish.name,
            image: dish.image,
            unitPrice: dish.price,
            quantity: 1,
            spice: dish.isSpicy ? 'Medium Warm' : 'Mild',
            addons: [],
            notes: '',
          },
        ],
      }
    }
    case 'REMOVE_ITEM':
      return { ...state, items: state.items.filter(i => i.uniqueId !== action.uniqueId) }
    case 'UPDATE_QTY': {
      const updated = state.items
        .map(i =>
          i.uniqueId === action.uniqueId
            ? { ...i, quantity: i.quantity + action.delta }
            : i
        )
        .filter(i => i.quantity > 0)
      return { ...state, items: updated }
    }
    case 'CLEAR':
      return { ...state, items: [], appliedPromo: null }
    case 'APPLY_PROMO':
      return { ...state, appliedPromo: action.promo }
    default:
      return state
  }
}

function loadInitial() {
  try {
    const saved =
      localStorage.getItem('habeshabites_cart') ||
      localStorage.getItem('biteroute_cart')
    return saved ? JSON.parse(saved) : []
  } catch (_) {
    return []
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, {
    items: loadInitial(),
    appliedPromo: null,
  })

  useEffect(() => {
    localStorage.setItem('habeshabites_cart', JSON.stringify(state.items))
  }, [state.items])

  const totalCount = useMemo(
    () => state.items.reduce((s, i) => s + i.quantity, 0),
    [state.items]
  )

  const subtotal = useMemo(
    () => state.items.reduce((s, i) => s + i.unitPrice * i.quantity, 0),
    [state.items]
  )

  const deliveryFee = subtotal > 0 ? (subtotal > 500 ? 0 : 50) : 0

  const discount = state.appliedPromo
    ? state.appliedPromo.code === 'FREESHIP'
      ? 0
      : (subtotal * state.appliedPromo.pct) / 100
    : 0

  const total = subtotal - discount + deliveryFee

  function addItem(dish, qty, spice, addons, notes) {
    const addonsTotal = addons.reduce((s, a) => s + a.price, 0)
    dispatch({
      type: 'ADD_ITEM',
      item: {
        uniqueId: `${dish.id}-${Date.now()}`,
        dishId: dish.id,
        name: dish.name,
        image: dish.image,
        unitPrice: dish.price + addonsTotal,
        quantity: qty,
        spice,
        addons,
        notes,
      },
    })
  }

  function quickAdd(dish) {
    dispatch({ type: 'QUICK_ADD', dish })
  }

  function removeItem(uniqueId) {
    dispatch({ type: 'REMOVE_ITEM', uniqueId })
  }

  function updateQuantity(uniqueId, delta) {
    dispatch({ type: 'UPDATE_QTY', uniqueId, delta })
  }

  function clearCart() {
    dispatch({ type: 'CLEAR' })
  }

  function applyPromo(code) {
    const upper = code.trim().toUpperCase()
    const found = PROMO_CODES[upper]
    if (found) {
      dispatch({ type: 'APPLY_PROMO', promo: { code: upper, ...found } })
      return { ok: true, message: found.label }
    }
    return { ok: false, message: 'Invalid promo code' }
  }

  const value = {
    items: state.items,
    totalCount,
    subtotal,
    deliveryFee,
    discount,
    total,
    appliedPromo: state.appliedPromo,
    addItem,
    quickAdd,
    removeItem,
    updateQuantity,
    clearCart,
    applyPromo,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
