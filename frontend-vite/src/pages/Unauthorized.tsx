import { useNavigate } from 'react-router-dom'
import { FaLock } from 'react-icons/fa'
import Button from '../components/Button'

export default function Unauthorized() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="flex justify-center mb-6">
          <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center">
            <FaLock className="text-red-600 text-4xl" />
          </div>
        </div>
        
        <h1 className="text-3xl font-bold text-text-primary mb-3">
          Access Denied
        </h1>
        
        <p className="text-text-secondary mb-8">
          You don't have permission to access this page. Please contact your administrator if you believe this is an error.
        </p>

        <div className="w-48 mx-auto">
          <Button onClick={() => navigate('/dashboard')}>
            Go to Dashboard
          </Button>
        </div>
      </div>
    </div>
  )
}
