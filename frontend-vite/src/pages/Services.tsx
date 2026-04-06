import { useState, useEffect } from 'react'
import Input from '../components/Input'
import Select from '../components/Select'
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'
import { API } from '../context/AuthContext'
import { canPerformAction } from '../utils/permissions'

interface ServiceRequest {
  id: string
  requestNumber: string
  room: string | null
  serviceType: string
  details: any
  cost: string
  status: string
  createdAt: string
}

const SERVICE_TYPE_LABELS: Record<string, string> = {
  room_service: 'Room Service',
  maintenance: 'Maintenance',
  cleaning: 'Cleaning',
  laundry: 'Laundry',
  concierge: 'Concierge',
}

export default function Services() {
  const { user } = useAuth()
  const [showForm, setShowForm] = useState(false)
  const [services, setServices] = useState<ServiceRequest[]>([])
  const [rooms, setRooms] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    roomId: '',
    serviceType: 'room_service',
    description: '',
    amount: '',
  })

  const canCreate = canPerformAction('Services', 'CREATE', user?.role)

  const serviceTypes = [
    { value: 'room_service', label: 'Room Service' },
    { value: 'laundry', label: 'Laundry' },
    { value: 'cleaning', label: 'Cleaning' },
    { value: 'maintenance', label: 'Maintenance' },
    { value: 'concierge', label: 'Concierge' },
  ]

  const [roomMap, setRoomMap] = useState<Record<string, string>>({})
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 4000)
  }

  const fetchServices = async () => {
    try {
      const res = await API.get('/services/')
      const data = Array.isArray(res.data) ? res.data : (res.data.results || res.data.data || [])
      setServices(data)
    } catch (err) {
      console.error('Failed to load services:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchServices()
    API.get('/rooms/').then(res => {
      const data = Array.isArray(res.data) ? res.data : (res.data.results || res.data.data || [])
      setRooms(data)
      const map: Record<string, string> = {}
      data.forEach((r: any) => { map[r.id] = r.roomNumber })
      setRoomMap(map)
    }).catch(console.error)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await API.post('/services/', {
        room: formData.roomId || null,
        service_type: formData.serviceType,
        details: { description: formData.description },
        cost: parseFloat(formData.amount) || 0,
        status: 'pending',
        urgency: 'medium',
      })
      showToast('Service added successfully!')
      setShowForm(false)
      setFormData({ roomId: '', serviceType: 'room_service', description: '', amount: '' })
      fetchServices()
    } catch (err: any) {
      showToast('Failed to add service.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleMarkCompleted = async (serviceId: string) => {
    try {
      await API.post(`/services/${serviceId}/mark_completed/`)
      fetchServices()
      showToast('Service marked as completed!')
    } catch {
      showToast('Failed to mark as completed.', 'error')
    }
  }

  const getRoomNumber = (service: ServiceRequest) => {
    if (service.room && roomMap[service.room]) return roomMap[service.room]
    return '—'
  }

  const getDescription = (service: ServiceRequest) => {
    if (typeof service.details === 'object' && service.details?.description) return service.details.description
    if (typeof service.details === 'string') return service.details
    return '—'
  }

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 flex items-start gap-3 px-5 py-4 rounded-xl shadow-lg border max-w-sm w-full
          ${toast.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' : 'bg-green-50 border-green-200 text-green-800'}`}>
          <div className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold
            ${toast.type === 'error' ? 'bg-red-500' : 'bg-green-500'}`}>
            {toast.type === 'error' ? '✕' : '✓'}
          </div>
          <p className="text-sm font-medium">{toast.message}</p>
          <button onClick={() => setToast(null)} className="ml-auto text-gray-400 hover:text-gray-600 text-lg leading-none">&times;</button>
        </div>
      )}

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-text-primary mb-1">Room Services</h1>
          <p className="text-sm text-text-secondary">Track and manage guest services and charges</p>
        </div>
        {canCreate && (
          <div className="w-48">
            <Button onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : 'Add Service'}
            </Button>
          </div>
        )}
      </div>

      {showForm && canCreate && (
        <div className="rounded-xl border border-border p-6">
          <h2 className="text-lg font-bold text-text-primary mb-4">Add Service</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Room</label>
                <select
                  value={formData.roomId}
                  onChange={(e) => setFormData({ ...formData, roomId: e.target.value })}
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:border-primary"
                >
                  <option value="">Select room (optional)</option>
                  {rooms.map(r => (
                    <option key={r.id} value={r.id}>Room {r.roomNumber}</option>
                  ))}
                </select>
              </div>
              <Select
                label="Service Type *"
                value={formData.serviceType}
                onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })}
                options={serviceTypes}
              />
              <Input
                label="Description *"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Service details"
                required
              />
              <Input
                label="Amount"
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                placeholder="0.00"
              />
            </div>
            <div className="w-48">
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Adding...' : 'Add Service'}
              </Button>
            </div>
          </form>
        </div>
      )}

      <div className="rounded-xl border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-input-bg text-left">
            <tr>
              <th className="px-4 py-3 font-semibold text-text-primary">Request #</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Room</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Service Type</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Description</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Amount</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Date</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Status</th>
              {canCreate && <th className="px-4 py-3 font-semibold text-text-primary">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-text-secondary">Loading...</td></tr>
            )}
            {!loading && services.length === 0 && (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-text-secondary">No service requests found.</td></tr>
            )}
            {services.map((service) => (
              <tr key={service.id} className="border-t border-border">
                <td className="px-4 py-3 font-semibold text-primary text-xs">{service.requestNumber}</td>
                <td className="px-4 py-3 font-semibold text-text-primary">{getRoomNumber(service)}</td>
                <td className="px-4 py-3 text-text-secondary">
                  {SERVICE_TYPE_LABELS[service.serviceType] || service.serviceType}
                </td>
                <td className="px-4 py-3 text-text-secondary">{getDescription(service)}</td>
                <td className="px-4 py-3 text-text-primary font-semibold">${parseFloat(service.cost || '0').toFixed(2)}</td>
                <td className="px-4 py-3 text-text-secondary">{service.createdAt?.slice(0, 10)}</td>
                <td className="px-4 py-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    service.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {service.status === 'completed' ? 'Completed' : 'Pending'}
                  </span>
                </td>
                {canCreate && (
                  <td className="px-4 py-3">
                    {service.status !== 'completed' && (
                      <button
                        onClick={() => handleMarkCompleted(service.id)}
                        className="text-green-600 hover:underline text-sm font-medium"
                      >
                        Mark Done
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
