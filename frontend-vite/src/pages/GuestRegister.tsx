import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Input from '../components/Input'
import Select from '../components/Select'
import Button from '../components/Button'
import { API } from '../context/AuthContext'

export default function GuestRegister() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '', 
    idType: 'passport',
    idNumber: ''
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      const payload = {
        email: formData.email,
        first_name: formData.firstName,
        last_name: formData.lastName,
        phone_number: formData.phone,
        identification_type: formData.idType,
        identification_number: formData.idNumber
      }
      
      await API.post('/auth/register/', payload)

      setSuccess('Registration successful! Please check your email inbox for your password.')
      
    } catch (err: any) {
      console.error(err)
      if (err.response) {
          if (err.response.headers['content-type']?.includes('text/html')) {
             setError('A server error occurred. Please contact support.')
          } else if (err.response.data) {
              const data = err.response.data
              const msg = data.detail || data.message || (typeof data === 'string' ? data : JSON.stringify(data))
              setError(msg)
          } else {
             setError('Registration failed. Please try again.')
          }
      } else {
         setError('Registration failed. Please check your network connection.')
      }
    } finally {
        setLoading(false)
    }
  }

  if (success) {
      return (
        <div className="min-h-screen bg-white flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-md text-center space-y-4">
                <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
                    <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Registration Successful!</h2>
                <p className="text-gray-600">
                    We have sent your login credentials to <strong>{formData.email}</strong>.
                    <br/>Please check your email to retrieve your password.
                </p>
                <div className="pt-4">
                    <Button onClick={() => navigate('/login')}>
                        Go to Login
                    </Button>
                </div>
            </div>
        </div>
      )
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8">
          <h1 className="text-text-primary font-extrabold text-3xl mb-2">
            Create your account
          </h1>
          <p className="text-text-secondary text-base font-medium">
            Join KeyToGo. We'll email your credentials to you.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="First Name"
              value={formData.firstName}
              onChange={(e) => setFormData({...formData, firstName: e.target.value})}
              placeholder="John"
              required
            />
            <Input
              label="Last Name"
              value={formData.lastName}
              onChange={(e) => setFormData({...formData, lastName: e.target.value})}
              placeholder="Doe"
              required
            />
          </div>

          <Input
            label="Email Address"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            placeholder="john@example.com"
            required
          />

          <Input
            label="Phone Number"
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({...formData, phone: e.target.value})}
            placeholder="+250 788 000 000"
            required
          />

            <div className="grid grid-cols-3 gap-4">
            <div className="col-span-1">
                <Select
                  label="ID Type"
                  value={formData.idType}
                  onChange={(e) => setFormData({...formData, idType: e.target.value})}
                  options={[
                      { value: 'passport', label: 'Passport' },
                      { value: 'id_card', label: 'National ID' }
                  ]}
                />
            </div>
            <div className="col-span-2">
                <Input
                label="ID / Passport Number"
                value={formData.idNumber}
                onChange={(e) => setFormData({...formData, idNumber: e.target.value})}
                placeholder="X0000000"
                required
                />
            </div>
            </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <div className="mt-6">
            <Button type="submit" disabled={loading}>
              {loading ? 'Creating Account...' : 'Sign Up'}
            </Button>
          </div>
          
          <div className="text-center text-sm text-text-secondary mt-4">
            Already have an account?{' '}
            <Link to="/login" className="text-primary font-bold hover:underline">
              Log in
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
