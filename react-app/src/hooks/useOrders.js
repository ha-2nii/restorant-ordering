import { useState, useEffect } from 'react'
import { getUserOrders } from '../api/ordersApi.js'

export function useOrders(userId) {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!userId) {
      // Load from localStorage when no user id
      try {
        const local = JSON.parse(localStorage.getItem('habeshabites_admin_orders') || '[]')
        setOrders(local)
      } catch (_) {
        setOrders([])
      }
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
          setOrders(local)
        } catch (_2) {
          setOrders([])
        }
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [userId])

  return { orders, loading, error }
}
