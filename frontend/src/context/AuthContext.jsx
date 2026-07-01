import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = sessionStorage.getItem('nexbank_user')
      return saved ? JSON.parse(saved) : null
    } catch { return null }
  })
  const [token, setToken] = useState(() => sessionStorage.getItem('nexbank_token') || null)

  const login = (userData, authToken) => {
    setUser(userData)
    setToken(authToken)
    sessionStorage.setItem('nexbank_user', JSON.stringify(userData))
    sessionStorage.setItem('nexbank_token', authToken)
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    sessionStorage.removeItem('nexbank_user')
    sessionStorage.removeItem('nexbank_token')
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuth: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)