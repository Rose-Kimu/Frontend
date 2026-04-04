import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { UserRole } from '../utils/permissions'
import { LoginResponse, User as BackendUser } from '../types/backend'

// Configure Axios Base URL - centralized here or in a separate api.ts file
export const API = axios.create({
  // Use absolute URL to avoid proxy issues, relying on CORS settings in backend
  baseURL: 'http://127.0.0.1:8000/api', 
})

// Extend BackendUser if needed, or just use it. 
// We ensure 'role' matches our permission system.
// We omit 'role' from BackendUser to avoid conflict between backend and frontend role definitions
interface User extends Omit<BackendUser, 'role'> {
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
    const token = localStorage.getItem('token')

    if (storedUser && token) {
      try {
        const parsed = JSON.parse(storedUser) as User

        // Only hydrate if role is one of the known roles.
        const validRoles: UserRole[] = [
          'Receptionist',
          'Manager',
          'Accountant',
          'Admin',
          'Guest',
          'Housekeeper',
          'Chef',
        ]

        if (parsed && validRoles.includes(parsed.role)) {
          setUser(parsed)
          API.defaults.headers.common['Authorization'] = `Bearer ${token}`
        } else {
          // Stale or invalid user data – clear and force fresh login
          localStorage.removeItem('user')
          localStorage.removeItem('token')
        }
      } catch {
        // Corrupted JSON – clear and force fresh login
        localStorage.removeItem('user')
        localStorage.removeItem('token')
      }
    }
  }, [])

  const login = async (email: string, password: string) => {
    try {
      // Clear any existing auth headers before attempting login
      delete API.defaults.headers.common['Authorization'];
      
      // Connect to the Real Backend Endpoint (Django requires trailing slash)
      const response = await API.post<LoginResponse>('/auth/login/', { email, password })
      
      const { user: apiUser, token } = response.data
      
      if (response.data.success) {
        // Cast the backend user to our frontend User interface
        const authenticatedUser = apiUser as unknown as User 
        
        // 1. Save to State
        setUser(authenticatedUser)
        
        // 2. Save to LocalStorage (Persist login)
        localStorage.setItem('user', JSON.stringify(authenticatedUser))
        localStorage.setItem('token', token)
        
        // 3. Set Token for future API requests
        API.defaults.headers.common['Authorization'] = `Bearer ${token}`
        
        // 4. Redirect based on role
        if (authenticatedUser.role === 'Guest') {
           navigate('/guest/portal')
        } else {
           navigate('/dashboard')
        }
      }
    } catch (error: any) {
      console.error("Login Failed:", error)
      if (error.response) {
        // Server responded with a status code outside of 2xx range
        alert(`Login failed: ${error.response.data.message || 'Invalid credentials'}`)
      } else if (error.request) {
        // Request was made but no response received
        alert("Login failed: No response from server. Please ensure the Backend is running on port 8000.")
      } else {
        // Something else happened
        alert(`Login failed: ${error.message}`)
      }
      throw error // Re-throw so the component knows it failed
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    delete API.defaults.headers.common['Authorization']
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
