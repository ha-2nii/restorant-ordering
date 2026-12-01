import { useState, useEffect, useCallback } from 'react'
import { fetchMenu, mapItem } from '../api/menuApi.js'

export function useMenu() {
  const [menuData, setMenuData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const items = await fetchMenu()
      setMenuData(items)
    } catch (_) {
      // localStorage fallback
      try {
        const saved = localStorage.getItem('habeshabites_admin_menu')
        if (saved) {
          const parsed = JSON.parse(saved)
          if (Array.isArray(parsed) && parsed.length > 0) {
            if (parsed.some(d => d.name === 'Special Sizzling Ribeye Tibs' && d.id === 1)) {
              setMenuData([])
              localStorage.setItem('habeshabites_admin_menu', JSON.stringify([]))
            } else {
              const mapped = parsed
                .filter(item => item.is_available == 1)
                .map(mapItem)
              setMenuData(mapped)
            }
          } else {
            setMenuData([])
          }
        } else {
          setMenuData([])
        }
      } catch (e) {
        setMenuData([])
        setError(e)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  return { menuData, loading, error, refetch: load }
}
