import { createContext, useContext, useState, useEffect } from 'react'
import { Role } from './types'

interface AuthContextType {
  auth: { role: Role | null; pin: string; isAuthenticated: boolean }
  login: (role: Role, pin: string) => Promise<boolean>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const ASSISTANT_PIN = '1234'
const DOCTOR_PIN = '5678'

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [auth, setAuth] = useState<{ role: Role | null; pin: string; isAuthenticated: boolean }>({ role: null, pin: '', isAuthenticated: false })

  useEffect(() => {
    const saved = localStorage.getItem('clinic_auth')
    if (saved) {
      try {
        setAuth(JSON.parse(saved))
      } catch {
        localStorage.removeItem('clinic_auth')
      }
    }
  }, [])

  const login = async (role: Role, pin: string): Promise<boolean> => {
    const expected = role === 'assistant' ? ASSISTANT_PIN : DOCTOR_PIN
    if (pin === expected) {
      setAuth({ role, pin, isAuthenticated: true })
      localStorage.setItem('clinic_auth', JSON.stringify({ role, pin, isAuthenticated: true }))
      return true
    }
    return false
  }

  const logout = () => {
    setAuth({ role: null, pin: '', isAuthenticated: false })
    localStorage.removeItem('clinic_auth')
  }

  return (
    <AuthContext.Provider value={{ auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}