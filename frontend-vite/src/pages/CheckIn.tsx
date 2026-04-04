import { useState, useEffect } from 'react'
import Input from '../components/Input'
import Select from '../components/Select'
import Button from '../components/Button'
import { API } from '../context/AuthContext'

interface Room {
  id: string
  roomNumber: string
  status: string
  roomTypeDetails: { name: string; pricePerNight: string } | null
}

export default function CheckIn() {
  const [rooms, setRooms] = useState<Room[]>([])
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    roomId: '',
    checkInDate: new Date().toISOString().slice(0, 10),
    checkOutDate: '',
    guestsCount: '1',
    paymentMethod: 'cash',
    advancePayment: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<any>(null)

  useEffect(() => {
    API.get('/rooms/').then(res => {
      const data = Array.isArray(res.data) ? res.data : (res.data.results || res.data.data || [])
      setRooms(data.filter((r: Room) => r.status === 'available'))
    }).catch(console.error)
  }, [])

  const paymentMethods = [
    { value: 'cash', label: 'Cash' },
    { value: 'mobile_money', label: 'Mobile Money' },
    { value: 'bank_transfer', label: 'Bank Transfer' },
    { value: 'card', label: 'Credit/Debit Card' },
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.roomId) { alert('Please select a room.'); return }
    if (!formData.checkOutDate) { alert('Please enter a check-out date.'); return }
    setSubmitting(true)
    setResult(null)
    try {
      // Step 1: Create a booking (walk-in)
      const bookingRes = await API.post('/bookings/', {
        room: formData.roomId,
        check_in_date: formData.checkInDate,
        check_out_date: formData.checkOutDate,
        guests_count: parseInt(formData.guestsCount),
        guest_info: {
          name: formData.fullName,
          phone: formData.phone,
          email: formData.email,
        },
        total_amount: 0,
        currency: 'USD',
      })
      const bookingId = bookingRes.data.id

      // Step 2: Call check-in action
      const checkinPayload: any = {
        payment_method: formData.paymentMethod,
        currency: 'USD',
      }
      if (formData.advancePayment && parseFloat(formData.advancePayment) > 0) {
        checkinPayload.advance_payment = parseFloat(formData.advancePayment)
      }
      const checkinRes = await API.post(`/bookings/${bookingId}/check-in/`, checkinPayload)
      setResult(checkinRes.data)

      // Reset form
      setFormData({
        fullName: '', phone: '', email: '', roomId: '',
        checkInDate: new Date().toISOString().slice(0, 10),
        checkOutDate: '', guestsCount: '1', paymentMethod: 'cash', advancePayment: '',
      })
      // Refresh available rooms
      API.get('/rooms/').then(res => {
        const data = Array.isArray(res.data) ? res.data : (res.data.results || res.data.data || [])
        setRooms(data.filter((r: Room) => r.status === 'available'))
      })
    } catch (err: any) {
      const msg = err.response?.data?.error
        || err.response?.data?.nonFieldErrors?.[0]
        || err.response?.data?.detail
        || 'Check-in failed. Please try again.'
      alert(`Error: ${msg}`)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary mb-1">Guest Check-In</h1>
        <p className="text-sm text-text-secondary">
          Record guest information and assign rooms
        </p>
      </div>

      {result && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-green-800 font-semibold">Check-in successful!</p>
          <p className="text-sm text-green-700 mt-1">
            Folio: <strong>{result.folioId}</strong> | Room: <strong>{result.roomNumber}</strong> | Advance Paid: <strong>${result.advancePaid}</strong>
          </p>
        </div>
      )}

      <div className="rounded-xl border border-border p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Full Name *"
              type="text"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              placeholder="Enter full name"
              required
            />
            <Input
              label="Phone Number *"
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="Enter phone number"
              required
            />
            <Input
              label="Email Address"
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
                <option value="">Select available room</option>
                {rooms.map(r => (
                  <option key={r.id} value={r.id}>
                    Room {r.roomNumber} {r.roomTypeDetails ? `— ${r.roomTypeDetails.name} ($${r.roomTypeDetails.pricePerNight}/night)` : ''}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Check-In Date *"
              type="date"
              value={formData.checkInDate}
              onChange={(e) => setFormData({ ...formData, checkInDate: e.target.value })}
              required
            />
            <Input
              label="Check-Out Date *"
              type="date"
              value={formData.checkOutDate}
              onChange={(e) => setFormData({ ...formData, checkOutDate: e.target.value })}
              required
            />
            <Input
              label="Number of Guests"
              type="number"
              value={formData.guestsCount}
              onChange={(e) => setFormData({ ...formData, guestsCount: e.target.value })}
              placeholder="1"
            />
            <Select
              label="Payment Method *"
              value={formData.paymentMethod}
              onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
              options={paymentMethods}
            />
            <Input
              label="Advance Payment"
              type="number"
              value={formData.advancePayment}
              onChange={(e) => setFormData({ ...formData, advancePayment: e.target.value })}
              placeholder="0.00"
            />
          </div>

          <div className="flex gap-4 pt-4">
            <div className="w-48">
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Processing...' : 'Check In Guest'}
              </Button>
            </div>
            <div className="w-48">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setFormData({
                  fullName: '', phone: '', email: '', roomId: '',
                  checkInDate: new Date().toISOString().slice(0, 10),
                  checkOutDate: '', guestsCount: '1', paymentMethod: 'cash', advancePayment: '',
                })}
              >
                Clear Form
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
