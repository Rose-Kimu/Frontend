import { useState, useEffect } from 'react'
import Select from '../components/Select'
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'
import { API } from '../context/AuthContext'
import { canPerformAction } from '../utils/permissions'

interface MaintenanceRequest {
  id: string
  requestNumber: string
  roomDetails: { roomNumber: string } | null
  details: { issue_type?: string; description?: string }
  urgency: string
  status: string
  createdAt: string
}

interface Room {
  id: string
  roomNumber: string
}

const ISSUE_TYPES = [
  { value: 'Plumbing', label: 'Plumbing' },
  { value: 'Electrical', label: 'Electrical' },
  { value: 'HVAC', label: 'HVAC' },
  { value: 'Furniture', label: 'Furniture' },
  { value: 'Appliances', label: 'Appliances' },
  { value: 'Other', label: 'Other' },
]

const PRIORITIES = [
  { value: 'low', label: 'Low' },
  { value: 'normal', label: 'Normal' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
]

const PRIORITY_COLORS: Record<string, string> = {
  low: 'bg-gray-100 text-gray-800',
  normal: 'bg-blue-100 text-blue-800',
  high: 'bg-orange-100 text-orange-800',
  urgent: 'bg-red-100 text-red-800',
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  in_progress: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-gray-100 text-gray-600',
}

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending',
  in_progress: 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

export default function Maintenance() {
  const { user } = useAuth()
  const [showForm, setShowForm] = useState(false)
  const [requests, setRequests] = useState<MaintenanceRequest[]>([])
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    roomId: '',
    issueType: 'Plumbing',
    description: '',
    priority: 'normal',
  })

  const canCreate = canPerformAction('Maintenance', 'CREATE', user?.role)
  const canModify = canPerformAction('Maintenance', 'MODIFY', user?.role)

  const fetchRequests = async () => {
    try {
      const res = await API.get('/services/?service_type=maintenance')
      const data = Array.isArray(res.data) ? res.data : (res.data.results || [])
      setRequests(data)
    } catch (err) {
      console.error('Failed to load maintenance requests:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRequests()
    API.get('/rooms/').then(res => {
      const data = Array.isArray(res.data) ? res.data : (res.data.results || res.data.data || [])
      setRooms(data)
      if (data.length > 0) setFormData(f => ({ ...f, roomId: data[0].id }))
    }).catch(console.error)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.roomId) { alert('Please select a room.'); return }
    setSubmitting(true)
    try {
      await API.post('/services/', {
        room: formData.roomId,
        service_type: 'maintenance',
        urgency: formData.priority,
        details: {
          issue_type: formData.issueType,
          description: formData.description,
        },
      })
      setShowForm(false)
      setFormData({ roomId: rooms[0]?.id || '', issueType: 'Plumbing', description: '', priority: 'normal' })
      fetchRequests()
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to submit maintenance request.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    setUpdatingId(id)
    try {
      await API.patch(`/services/${id}/`, { status: newStatus })
      fetchRequests()
    } catch (err) {
      console.error('Failed to update status:', err)
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-text-primary mb-1">Maintenance Requests</h1>
          <p className="text-sm text-text-secondary">Track and manage maintenance issues</p>
        </div>
        {canCreate && (
          <div className="w-48">
            <Button onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : 'New Request'}
            </Button>
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total', value: requests.length, color: 'text-text-primary' },
          { label: 'Pending', value: requests.filter(r => r.status === 'pending').length, color: 'text-yellow-600' },
          { label: 'In Progress', value: requests.filter(r => r.status === 'in_progress').length, color: 'text-blue-600' },
          { label: 'Completed', value: requests.filter(r => r.status === 'completed').length, color: 'text-green-600' },
        ].map(({ label, value, color }) => (
          <div key={label} className="rounded-xl border border-border p-4">
            <p className="text-sm text-text-secondary mb-1">{label}</p>
            <p className={`text-2xl font-bold ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Create form */}
      {showForm && canCreate && (
        <div className="rounded-xl border border-border p-6">
          <h2 className="text-lg font-bold text-text-primary mb-4">Submit Maintenance Request</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Room *</label>
                <select
                  value={formData.roomId}
                  onChange={e => setFormData({ ...formData, roomId: e.target.value })}
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:border-primary"
                  required
                >
                  <option value="">Select a room</option>
                  {rooms.map(r => (
                    <option key={r.id} value={r.id}>Room {r.roomNumber}</option>
                  ))}
                </select>
              </div>
              <Select
                label="Issue Type *"
                value={formData.issueType}
                onChange={e => setFormData({ ...formData, issueType: e.target.value })}
                options={ISSUE_TYPES}
              />
              <Select
                label="Priority *"
                value={formData.priority}
                onChange={e => setFormData({ ...formData, priority: e.target.value })}
                options={PRIORITIES}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-text-primary mb-2">Description *</label>
              <textarea
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                className="w-full rounded-lg px-4 py-3 border border-border bg-input-bg text-sm outline-none focus:border-primary transition-colors"
                rows={4}
                placeholder="Describe the issue..."
                required
              />
            </div>
            <div className="w-48">
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Request'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Table */}
      <div className="rounded-xl border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-input-bg text-left">
            <tr>
              <th className="px-4 py-3 font-semibold text-text-primary">Ref</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Room</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Issue Type</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Description</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Priority</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Status</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Date</th>
              {canModify && <th className="px-4 py-3 text-right font-semibold text-text-primary">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-text-secondary">Loading...</td></tr>
            )}
            {!loading && requests.length === 0 && (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-text-secondary">No maintenance requests found.</td></tr>
            )}
            {requests.map(req => (
              <tr key={req.id} className="border-t border-border hover:bg-gray-50">
                <td className="px-4 py-3 text-xs font-semibold text-primary">{req.requestNumber}</td>
                <td className="px-4 py-3 font-semibold text-text-primary">{req.roomDetails?.roomNumber || '—'}</td>
                <td className="px-4 py-3 text-text-secondary">{req.details?.issue_type || '—'}</td>
                <td className="px-4 py-3 text-text-secondary max-w-xs truncate">{req.details?.description || '—'}</td>
                <td className="px-4 py-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${PRIORITY_COLORS[req.urgency] || 'bg-gray-100 text-gray-800'}`}>
                    {req.urgency}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${STATUS_COLORS[req.status] || ''}`}>
                    {STATUS_LABELS[req.status] || req.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-text-secondary">
                  {req.createdAt ? new Date(req.createdAt).toLocaleDateString() : '—'}
                </td>
                {canModify && (
                  <td className="px-4 py-3 text-right">
                    {req.status === 'pending' && (
                      <button
                        onClick={() => handleStatusUpdate(req.id, 'in_progress')}
                        disabled={updatingId === req.id}
                        className="text-blue-600 hover:underline text-xs font-medium mr-3"
                      >
                        Start
                      </button>
                    )}
                    {req.status === 'in_progress' && (
                      <button
                        onClick={() => handleStatusUpdate(req.id, 'completed')}
                        disabled={updatingId === req.id}
                        className="text-green-600 hover:underline text-xs font-medium"
                      >
                        Complete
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
