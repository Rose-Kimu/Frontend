import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { UserRole } from '../utils/permissions'

interface User {
  id: string
  email: string
  name: string
  role: UserRole
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    // Check if user is already logged in
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
  }, [])

  const login = async (email: string, password: string) => {
    // TODO: Replace with actual API call
    // Mock login - determine role based on email
    let role: UserRole = 'Receptionist'
    
    if (email.includes('manager')) {
      role = 'Manager'
    } else if (email.includes('accountant')) {
      role = 'Accountant'
    } else if (email.includes('admin')) {
      role = 'Admin'
    } else if (email.includes('guest')) {
      role = 'Guest'
    }

    const mockUser: User = {
      id: '1',
      email,
      name: email.split('@')[0],
      role,
    }

    setUser(mockUser)
    localStorage.setItem('user', JSON.stringify(mockUser))
    localStorage.setItem('token', 'dummy-token')
    
    // Redirect based on role
    if (role === 'Guest') {
      navigate('/guest/portal')
    } else {
      navigate('/dashboard')
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    navigate('/login')
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
