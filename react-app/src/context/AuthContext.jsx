import React, { createContext, useContext, useState, useEffect } from 'react'
import * as authApi from '../api/authApi.js'

const AuthContext = createContext(null)

function loadStoredUser() {
  try {
    const s = localStorage.getItem('habeshabites_user')
    return s ? JSON.parse(s) : null
  } catch (_) {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadStoredUser)
  const [isLoading, setIsLoading] = useState(false)
  const [profileStats, setProfileStats] = useState(null)

  async function login(email, password) {
    setIsLoading(true)
    try {
      const data = await authApi.login({ email, password })
      const u = data.user
      setUser(u)
      localStorage.setItem('habeshabites_user', JSON.stringify(u))
      return u
    } catch (err) {
      // Offline fallback only for genuine network failures (TypeError), not auth errors (401)
      if (err instanceof TypeError) {
        const fallback = { id: null, name: email.split('@')[0], email, role: 'customer' }
        setUser(fallback)
        localStorage.setItem('habeshabites_user', JSON.stringify(fallback))
        return fallback
      }
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  async function register(name, email, password, phone) {
    setIsLoading(true)
    try {
      const data = await authApi.register({ name, email, password, phone })
      return data
    } finally {
      setIsLoading(false)
    }
  }

  async function logout() {
    await authApi.logout()
    setUser(null)
    localStorage.removeItem('habeshabites_user')
  }

  async function loadMe() {
    if (!user?.id) return
    try {
      const data = await authApi.getMe(user.id)
      if (data.success && data.user) {
        setUser(data.user)
        localStorage.setItem('habeshabites_user', JSON.stringify(data.user))
        if (data.stats) setProfileStats(data.stats)
      }
    } catch (_) {}
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, loadMe, profileStats }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
