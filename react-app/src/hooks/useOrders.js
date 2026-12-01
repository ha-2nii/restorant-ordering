import { useState, useEffect } from 'react'
import { getUserOrders } from '../api/ordersApi.js'

function filterLocalOrders(orders, userId, userName) {
  if (!orders || orders.length === 0) return []
  return orders.filter(o => {
    if (userId && o.user_id && String(o.user_id) === String(userId)) return true
    if (userName && o.customer_name && o.customer_name.toLowerCase() === userName.toLowerCase()) return true
    // If neither userId nor userName match anything, show nothing (not all orders)
    return false
  })
}

export function useOrders(userId, userName) {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!userId) {
      // No user logged in — return empty rather than leaking all orders
      setOrders([])
      setLoading(false)
      return
    }

    async function load() {
      setLoading(true)
      try {
        const data = await getUserOrders(userId)
        if (data.success && Array.isArray(data.orders)) {
          setOrders(data.orders)
        } else {
          throw new Error('No orders')
        }
      } catch (_) {
        try {
          const local = JSON.parse(localStorage.getItem('habeshabites_admin_orders') || '[]')
          setOrders(filterLocalOrders(local, userId, userName))
        } catch (_2) {
          setOrders([])
        }
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [userId, userName])

  return { orders, loading, error }
}
