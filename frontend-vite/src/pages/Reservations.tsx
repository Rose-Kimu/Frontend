import { useState, useEffect } from 'react'
import Input from '../components/Input'
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'
import { API } from '../context/AuthContext'
import { canPerformAction } from '../utils/permissions'

interface Booking {
  id: string
  bookingReference: string
  guestInfo: { name: string; email: string; phone: string }
  roomDetails: { roomNumber: string } | null
  checkInDate: string
  checkOutDate: string
  status: string
  totalAmount: string
}

interface Room {
  id: string
  roomNumber: string
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-gray-100 text-gray-800',
  confirmed: 'bg-yellow-100 text-yellow-800',
  checked_in: 'bg-green-100 text-green-800',
  checked_out: 'bg-blue-100 text-blue-800',
  cancelled: 'bg-red-100 text-red-800',
}

const STATUS_DISPLAY: Record<string, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  checked_in: 'Checked In',
  checked_out: 'Checked Out',
  cancelled: 'Cancelled',
}

export default function Reservations() {
  const { user } = useAuth()
  const [showForm, setShowForm] = useState(false)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    guestName: '',
    phone: '',
    email: '',
    roomId: '',
    arrivalDate: '',
    departureDate: '',
    guestsCount: '1',
  })

  const canCreate = canPerformAction('Reservations', 'CREATE', user?.role)
  const canModify = canPerformAction('Reservations', 'MODIFY', user?.role)
  const canDelete = canPerformAction('Reservations', 'DELETE', user?.role)

  const fetchBookings = async () => {
    try {
      const res = await API.get('/bookings/')
      const data = Array.isArray(res.data) ? res.data : (res.data.results || res.data.data || [])
      setBookings(data)
    } catch (err) {
      console.error('Failed to load bookings:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBookings()
    API.get('/rooms/').then(res => {
      const data = Array.isArray(res.data) ? res.data : (res.data.results || res.data.data || [])
      setRooms(data)
    }).catch(console.error)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.roomId) { alert('Please select a room.'); return }
    setSubmitting(true)
    try {
      await API.post('/bookings/', {
        room: formData.roomId,
        check_in_date: formData.arrivalDate,
        check_out_date: formData.departureDate,
        guests_count: parseInt(formData.guestsCount),
        guest_info: {
          name: formData.guestName,
          phone: formData.phone,
          email: formData.email,
        },
        total_amount: 0,
        currency: 'USD',
      })
      alert('Reservation created successfully!')
      setShowForm(false)
      setFormData({ guestName: '', phone: '', email: '', roomId: '', arrivalDate: '', departureDate: '', guestsCount: '1' })
      fetchBookings()
    } catch (err: any) {
      const msg = err.response?.data?.nonFieldErrors?.[0] || err.response?.data?.detail || 'Failed to create reservation.'
      alert(`Error: ${msg}`)
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancel = async (bookingId: string) => {
    if (!confirm('Cancel this reservation?')) return
    try {
      await API.patch(`/bookings/${bookingId}/`, { status: 'cancelled' })
      fetchBookings()
    } catch {
      alert('Failed to cancel reservation.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-text-primary mb-1">Reservation Management</h1>
          <p className="text-sm text-text-secondary">Manage advance bookings and reservations</p>
        </div>
        {canCreate && (
          <div className="w-48">
            <Button onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : 'New Reservation'}
            </Button>
          </div>
        )}
      </div>

      {!canCreate && (
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">
            <span className="font-semibold">View Only:</span> You don't have permission to create reservations.
          </p>
        </div>
      )}

      {showForm && canCreate && (
        <div className="rounded-xl border border-border p-6">
          <h2 className="text-lg font-bold text-text-primary mb-4">Create Reservation</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Guest Name *"
                value={formData.guestName}
                onChange={(e) => setFormData({ ...formData, guestName: e.target.value })}
                placeholder="Enter guest name"
                required
              />
              <Input
                label="Phone *"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="Enter phone number"
                required
              />
              <Input
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="guest@example.com"
              />
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Room *</label>
                <select
                  value={formData.roomId}
                  onChange={(e) => setFormData({ ...formData, roomId: e.target.value })}
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:border-primary"
                  required
                >
                  <option value="">Select a room</option>
                  {rooms.filter(r => (r as any).status === 'available').map(r => (
                    <option key={r.id} value={r.id}>Room {r.roomNumber}</option>
                  ))}
                </select>
              </div>
              <Input
                label="Arrival Date *"
                type="date"
                value={formData.arrivalDate}
                onChange={(e) => setFormData({ ...formData, arrivalDate: e.target.value })}
                required
              />
              <Input
                label="Departure Date *"
                type="date"
                value={formData.departureDate}
                onChange={(e) => setFormData({ ...formData, departureDate: e.target.value })}
                required
              />
              <Input
                label="Number of Guests"
                type="number"
                value={formData.guestsCount}
                onChange={(e) => setFormData({ ...formData, guestsCount: e.target.value })}
                placeholder="1"
              />
            </div>
            <div className="w-48">
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Creating...' : 'Create Reservation'}
              </Button>
            </div>
          </form>
        </div>
      )}

      <div className="rounded-xl border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-input-bg text-left">
            <tr>
              <th className="px-4 py-3 font-semibold text-text-primary">Reference</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Guest</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Room</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Arrival</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Departure</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Status</th>
              {(canModify || canDelete) && (
                <th className="px-4 py-3 text-right font-semibold text-text-primary">Actions</th>
              )}
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-text-secondary">Loading...</td></tr>
            )}
            {!loading && bookings.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-text-secondary">No reservations found.</td></tr>
            )}
            {bookings.map((booking) => (
              <tr key={booking.id} className="border-t border-border">
                <td className="px-4 py-3 font-semibold text-primary text-xs">{booking.bookingReference}</td>
                <td className="px-4 py-3 text-text-primary">{booking.guestInfo?.name || '—'}</td>
                <td className="px-4 py-3 text-text-secondary">{booking.roomDetails?.roomNumber || '—'}</td>
                <td className="px-4 py-3 text-text-secondary">{booking.checkInDate}</td>
                <td className="px-4 py-3 text-text-secondary">{booking.checkOutDate}</td>
                <td className="px-4 py-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${STATUS_COLORS[booking.status] || 'bg-gray-100 text-gray-800'}`}>
                    {STATUS_DISPLAY[booking.status] || booking.status}
                  </span>
                </td>
                {(canModify || canDelete) && (
                  <td className="px-4 py-3 text-right space-x-2">
                    {canDelete && booking.status !== 'cancelled' && booking.status !== 'checked_out' && (
                      <button
                        onClick={() => handleCancel(booking.id)}
                        className="text-red-600 hover:underline text-sm font-medium"
                      >
                        Cancel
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
