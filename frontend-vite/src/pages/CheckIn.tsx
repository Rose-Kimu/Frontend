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

interface Booking {
  id: string
  bookingReference: string
  guestInfo: { name: string; email: string; phone: string }
  roomDetails: { roomNumber: string; roomTypeDetails: { name: string; pricePerNight: string } | null } | null
  checkInDate: string
  checkOutDate: string
  totalAmount: string
  amountPaid: string
  status: string
}

const paymentMethods = [
  { value: 'cash', label: 'Cash' },
  { value: 'mobile_money', label: 'Mobile Money' },
  { value: 'bank_transfer', label: 'Bank Transfer' },
  { value: 'card', label: 'Credit/Debit Card' },
]

export default function CheckIn() {
  const [tab, setTab] = useState<'reserved' | 'walkin'>('reserved')

  // Reserved bookings
  const [reservedBookings, setReservedBookings] = useState<Booking[]>([])
  const [loadingReserved, setLoadingReserved] = useState(true)
  const [checkingInId, setCheckingInId] = useState<string | null>(null)
  const [advancePayments, setAdvancePayments] = useState<Record<string, string>>({})
  const [paymentMethodMap, setPaymentMethodMap] = useState<Record<string, string>>({})

  // Walk-in form
  const [rooms, setRooms] = useState<Room[]>([])
  const [formData, setFormData] = useState({
    fullName: '', phone: '', email: '', roomId: '',
    checkInDate: new Date().toISOString().slice(0, 10),
    checkOutDate: '', guestsCount: '1',
    paymentMethod: 'cash', advancePayment: '',
  })
  const [submitting, setSubmitting] = useState(false)

  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState('')

  const fetchReserved = async () => {
    setLoadingReserved(true)
    try {
      const res = await API.get('/bookings/')
      const all = Array.isArray(res.data) ? res.data : (res.data.results || res.data.data || [])
      setReservedBookings(all.filter((b: Booking) => b.status === 'confirmed' || b.status === 'pending'))
    } catch {
      setError('Failed to load reserved bookings.')
    } finally {
      setLoadingReserved(false)
    }
  }

  const fetchAvailableRooms = async () => {
    try {
      const res = await API.get('/rooms/')
      const data = Array.isArray(res.data) ? res.data : (res.data.results || res.data.data || [])
      setRooms(data.filter((r: Room) => r.status === 'available'))
    } catch { /* silent */ }
  }

  useEffect(() => {
    fetchReserved()
    fetchAvailableRooms()
  }, [])

  const handleReservedCheckIn = async (booking: Booking) => {
    setCheckingInId(booking.id)
    setError('')
    setResult(null)
    try {
      const advance = parseFloat(advancePayments[booking.id] || '0')
      const method = paymentMethodMap[booking.id] || 'cash'
      const payload: any = { payment_method: method, currency: 'USD' }
      if (advance > 0) payload.advance_payment = advance

      const res = await API.post(`/bookings/${booking.id}/check-in/`, payload)

      // Optimistically remove from list immediately so staff can't click twice
      setReservedBookings(prev => prev.filter(b => b.id !== booking.id))
      setResult(res.data)

      // Then sync in background
      fetchReserved()
      fetchAvailableRooms()
    } catch (err: any) {
      const msg = err.response?.data?.error || err.response?.data?.detail || 'Check-in failed.'
      setError(msg)
    } finally {
      setCheckingInId(null)
    }
  }

  const handleWalkInSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.roomId) { setError('Please select a room.'); return }
    if (!formData.checkOutDate) { setError('Please enter a check-out date.'); return }
    setSubmitting(true)
    setError('')
    setResult(null)
    try {
      // Step 1: Create booking
      const bookingRes = await API.post('/bookings/', {
        room: formData.roomId,
        check_in_date: formData.checkInDate,
        check_out_date: formData.checkOutDate,
        guests_count: parseInt(formData.guestsCount),
        guest_info: { name: formData.fullName, phone: formData.phone, email: formData.email },
        total_amount: 0,
        currency: 'USD',
      })
      const bookingId = bookingRes.data.id

      // Step 2: Check in immediately
      const payload: any = { payment_method: formData.paymentMethod, currency: 'USD' }
      if (formData.advancePayment && parseFloat(formData.advancePayment) > 0) {
        payload.advance_payment = parseFloat(formData.advancePayment)
      }
      const checkinRes = await API.post(`/bookings/${bookingId}/check-in/`, payload)
      setResult(checkinRes.data)

      setFormData({
        fullName: '', phone: '', email: '', roomId: '',
        checkInDate: new Date().toISOString().slice(0, 10),
        checkOutDate: '', guestsCount: '1', paymentMethod: 'cash', advancePayment: '',
      })
      fetchAvailableRooms()
    } catch (err: any) {
      const msg = err.response?.data?.error || err.response?.data?.nonFieldErrors?.[0]
        || err.response?.data?.detail || 'Check-in failed. Please try again.'
      setError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary mb-1">Guest Check-In</h1>
        <p className="text-sm text-text-secondary">Check in reserved guests or register a walk-in</p>
      </div>

      {/* Success banner */}
      {result && (
        <div className="flex items-start gap-3 p-4 bg-green-50 border border-green-200 rounded-xl">
          <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mt-0.5">✓</div>
          <div>
            <p className="font-semibold text-green-800">Check-in successful!</p>
            <p className="text-sm text-green-700 mt-0.5">
              Folio: <strong>{result.folioId}</strong> &nbsp;|&nbsp;
              Room: <strong>{result.roomNumber}</strong> &nbsp;|&nbsp;
              Advance Paid: <strong>${result.advancePaid}</strong>
            </p>
          </div>
          <button onClick={() => setResult(null)} className="ml-auto text-green-400 hover:text-green-600 text-lg leading-none">&times;</button>
        </div>
      )}

      {/* Error banner */}
      {error && (
        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
          <div className="w-6 h-6 rounded-full bg-red-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mt-0.5">✕</div>
          <p className="text-sm text-red-700 font-medium">{error}</p>
          <button onClick={() => setError('')} className="ml-auto text-red-400 hover:text-red-600 text-lg leading-none">&times;</button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border">
        {(['reserved', 'walkin'] as const).map(t => (
          <button key={t} onClick={() => { setTab(t); setResult(null); setError('') }}
            className={`px-6 py-2.5 text-sm font-semibold capitalize rounded-t-lg transition-colors
              ${tab === t ? 'bg-white border border-b-white border-border text-primary -mb-px' : 'text-text-secondary hover:text-text-primary'}`}>
            {t === 'reserved' ? `Reserved Bookings (${reservedBookings.length})` : 'Walk-In'}
          </button>
        ))}
      </div>

      {/* Reserved Bookings Tab */}
      {tab === 'reserved' && (
        <div className="space-y-4">
          {loadingReserved ? (
            <p className="text-sm text-text-secondary py-8 text-center">Loading reserved bookings...</p>
          ) : reservedBookings.length === 0 ? (
            <div className="text-center py-16 rounded-xl border border-border bg-white">
              <p className="text-text-secondary font-medium">No pending reservations</p>
              <p className="text-sm text-text-secondary mt-1">All caught up! Switch to Walk-In to check in a new guest.</p>
            </div>
          ) : (
            reservedBookings.map(booking => (
              <div key={booking.id} className="rounded-xl border border-border bg-white p-5">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-text-primary">{booking.guestInfo?.name || '—'}</span>
                      <span className={`px-2 py-0.5 text-xs font-semibold rounded-full
                        ${booking.status === 'confirmed' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'}`}>
                        {booking.status}
                      </span>
                    </div>
                    <p className="text-sm text-text-secondary">{booking.guestInfo?.email} &nbsp;·&nbsp; {booking.guestInfo?.phone}</p>
                    <p className="text-sm font-medium text-text-primary">
                      Room <strong>{booking.roomDetails?.roomNumber || '—'}</strong>
                      {booking.roomDetails?.roomTypeDetails && ` — ${booking.roomDetails.roomTypeDetails.name}`}
                    </p>
                    <p className="text-sm text-text-secondary">
                      {booking.checkInDate} → {booking.checkOutDate} &nbsp;·&nbsp;
                      Ref: <span className="font-mono text-primary">{booking.bookingReference}</span>
                    </p>
                    <p className="text-sm font-semibold text-text-primary">Total: ${booking.totalAmount}</p>
                  </div>

                  {/* Advance payment + check-in */}
                  <div className="flex flex-col gap-2 min-w-[220px]">
                    <select
                      value={paymentMethodMap[booking.id] || 'cash'}
                      onChange={e => setPaymentMethodMap(prev => ({ ...prev, [booking.id]: e.target.value }))}
                      className="px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:border-primary">
                      {paymentMethods.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                    </select>
                    <input
                      type="number"
                      placeholder="Advance payment (optional)"
                      value={advancePayments[booking.id] || ''}
                      onChange={e => setAdvancePayments(prev => ({ ...prev, [booking.id]: e.target.value }))}
                      className="px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:border-primary"
                    />
                    <button
                      onClick={() => handleReservedCheckIn(booking)}
                      disabled={checkingInId === booking.id}
                      className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold hover:opacity-90 disabled:opacity-50">
                      {checkingInId === booking.id ? 'Checking in...' : 'Check In'}
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Walk-In Tab */}
      {tab === 'walkin' && (
        <div className="rounded-xl border border-border bg-white p-6">
          <form onSubmit={handleWalkInSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Full Name *" type="text" value={formData.fullName} required
                onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                placeholder="Enter full name" />
              <Input label="Phone Number *" type="tel" value={formData.phone} required
                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                placeholder="Enter phone number" />
              <Input label="Email Address" type="email" value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
                placeholder="guest@example.com" />
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Room *</label>
                <select value={formData.roomId}
                  onChange={e => setFormData({ ...formData, roomId: e.target.value })}
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:border-primary" required>
                  <option value="">Select available room</option>
                  {rooms.map(r => (
                    <option key={r.id} value={r.id}>
                      Room {r.roomNumber}{r.roomTypeDetails ? ` — ${r.roomTypeDetails.name} ($${r.roomTypeDetails.pricePerNight}/night)` : ''}
                    </option>
                  ))}
                </select>
              </div>
              <Input label="Check-In Date *" type="date" value={formData.checkInDate} required
                onChange={e => setFormData({ ...formData, checkInDate: e.target.value })} />
              <Input label="Check-Out Date *" type="date" value={formData.checkOutDate} required
                onChange={e => setFormData({ ...formData, checkOutDate: e.target.value })} />
              <Input label="Number of Guests" type="number" value={formData.guestsCount}
                onChange={e => setFormData({ ...formData, guestsCount: e.target.value })}
                placeholder="1" />
              <Select label="Payment Method *" value={formData.paymentMethod}
                onChange={e => setFormData({ ...formData, paymentMethod: e.target.value })}
                options={paymentMethods} />
              <Input label="Advance Payment" type="number" value={formData.advancePayment}
                onChange={e => setFormData({ ...formData, advancePayment: e.target.value })}
                placeholder="0.00" />
            </div>

            <div className="flex gap-4 pt-4">
              <div className="w-48">
                <Button type="submit" disabled={submitting}>
                  {submitting ? 'Processing...' : 'Check In Guest'}
                </Button>
              </div>
              <div className="w-32">
                <Button type="button" variant="secondary"
                  onClick={() => {
                    setFormData({
                      fullName: '', phone: '', email: '', roomId: '',
                      checkInDate: new Date().toISOString().slice(0, 10),
                      checkOutDate: '', guestsCount: '1', paymentMethod: 'cash', advancePayment: '',
                    })
                    setError('')
                  }}>
                  Clear
                </Button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
