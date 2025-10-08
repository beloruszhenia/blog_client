import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api, auth } from '../services/api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)

  async function loadProfile() {
    if (!auth.getToken()) {
      setUser(null)
      return null
    }
    setLoading(true)
    try {
      const profile = await api.get('/api/users/profile')
      const u = profile?.data || profile || null
      setUser(u)
      return u
    } catch {
      auth.clear()
      setUser(null)
      return null
    } finally {
      setLoading(false)
    }
  }

  function logout() {
    auth.clear()
    setUser(null)
  }

  async function loginWithToken(token) {
    auth.setToken(token)
    return await loadProfile()
  }

  useEffect(() => {
    // On mount, try to load profile if token exists
    loadProfile()
    // Listen to token changes across tabs
    function onStorage(e) {
      if (e.key === 'auth_token') loadProfile()
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const value = useMemo(() => ({ user, loading, loadProfile, logout, loginWithToken }), [user, loading])

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}


