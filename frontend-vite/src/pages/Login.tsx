import { useState } from 'react'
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
        <div className="mb-8">
          <h1 className="text-text-primary font-extrabold text-4xl mb-2">
            Good to see you again.
          </h1>
          <p className="text-text-secondary text-base font-medium">
            Access your account to manage everything in one place.
          </p>
        </div>

        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm font-semibold text-text-primary mb-2">Test Accounts:</p>
          <div className="space-y-1 text-xs text-text-secondary">
            <p>• <span className="font-semibold">receptionist@hotel.com</span> - Receptionist (Check-in/out, Reservations)</p>
            <p>• <span className="font-semibold">manager@hotel.com</span> - Manager (Full access)</p>
            <p>• <span className="font-semibold">accountant@hotel.com</span> - Accountant (Reports & Billing)</p>
            <p>• <span className="font-semibold">admin@hotel.com</span> - Admin (Full access)</p>
            <p>• <span className="font-semibold">guest@hotel.com</span> - Guest (Guest Portal)</p>
            <p className="mt-2 italic">Password: any</p>
          </div>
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
            <a href="#" className="hover:underline">
              Forgot password?
            </a>
            <a href="#" className="hover:underline">
              Guest portal
            </a>
          </div>

          <div className="mt-6">
            <Button type="submit">
              Sign in
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
