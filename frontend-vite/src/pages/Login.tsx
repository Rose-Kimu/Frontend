import { useState } from 'react'
import { Link } from 'react-router-dom'
import Input from '../components/Input'
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { login } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    try {
      await login(email, password)
    } catch (err: any) {
      // Error is already alerted by AuthContext, but we can also set it here if we want 
      // to show it in the UI instead of just "Login failed"
      if (err.response && err.response.data && err.response.data.message) {
         setError(err.response.data.message)
      } else {
         setError('Login failed. Please checks your credentials or server connection.')
      }
    }
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="mb-2">
          <Link to="/guest/book-room" className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-primary font-medium">
            ← Back to Browse Rooms
          </Link>
        </div>
        <div className="mb-8 mt-4">
          <h1 className="text-text-primary font-extrabold text-4xl mb-2">
            Good to see you again.
          </h1>
          <p className="text-text-secondary text-base font-medium">
            Access your account to manage everything in one place.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Input
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="relative">
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <div className="flex items-center justify-between text-sm font-medium text-primary">
            <Link to="/forgot-password" className="hover:underline">
              Forgot password?
            </Link>
          </div>

          <div className="mt-6">
            <Button type="submit">
              Sign in
            </Button>
          </div>

          <p className="mt-4 text-center text-sm text-text-secondary">
             Don't have an account?{' '}
             <Link to="/register" className="font-semibold text-primary hover:underline">
               Sign up
             </Link>
          </p>
        </form>
      </div>
    </div>
  )
}
