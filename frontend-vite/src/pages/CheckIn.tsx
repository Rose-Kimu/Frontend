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
  statusLabel: string
}

const paymentMethods = [
  { value: 'cash', label: 'Cash' },
  { value: 'mobile_money', label: 'Mobile Money' },
  { value: 'bank_transfer', label: 'Bank Transfer' },
  { value: 'card', label: 'Credit/Debit Card' },
]

export default function CheckIn() {
  const [tab, setTab] = useState<'approved' | 'walkin'>('approved')

  // Approved bookings ready for check-in
  const [approvedBookings, setApprovedBookings] = useState<Booking[]>([])
  const [loadingApproved, setLoadingApproved] = useState(true)
  const [checkingInId, setCheckingInId] = useState<string | null>(null)
  const [advancePayments, setAdvancePayments] = useState<Record<string, string>>({})
  const [paymentMethodMap, setPaymentMethodMap] = useState<Record<string, string>>({})
  // ID details per booking
  const [idNumberMap, setIdNumberMap] = useState<Record<string, string>>({})
  const [idTypeMap, setIdTypeMap] = useState<Record<string, string>>({})

  // Walk-in form
  const [rooms, setRooms] = useState<Room[]>([])
  const [formData, setFormData] = useState({
    fullName: '', phone: '', email: '', roomId: '',
    checkInDate: new Date().toISOString().slice(0, 10),
    checkOutDate: '', guestsCount: '1',
    paymentMethod: 'cash', advancePayment: '',
    idType: 'id_card', idNumber: '',
  })
  const [submitting, setSubmitting] = useState(false)

  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState('')

  const fetchApproved = async () => {
    setLoadingApproved(true)
    try {
      // Use dedicated endpoint — returns only approved reservations
      const res = await API.get('/bookings/pending-checkins/')
      const data = Array.isArray(res.data) ? res.data : (res.data.results || res.data.data || [])
      setApprovedBookings(data)
    } catch {
      setError('Failed to load approved bookings.')
    } finally {
      setLoadingApproved(false)
    }
  }

  const fetchAvailableRooms = async () => {
    try {
      const res = await API.get('/rooms/available/')
      const data = Array.isArray(res.data) ? res.data : (res.data.available_rooms || res.data.results || res.data.data || [])
      setRooms(data)
    } catch { /* silent */ }
  }

  useEffect(() => {
    fetchApproved()
    fetchAvailableRooms()
  }, [])

  const handleApprovedCheckIn = async (booking: Booking) => {
    setCheckingInId(booking.id)
    setError('')
    setResult(null)
    try {
      const advance = parseFloat(advancePayments[booking.id] || '0')
      const method = paymentMethodMap[booking.id] || 'cash'
      const idNumber = idNumberMap[booking.id] || ''
      const idType = idTypeMap[booking.id] || 'id_card'
      const payload: any = { payment_method: method, currency: 'USD' }
      if (advance > 0) payload.advance_payment = advance
      if (idNumber) { payload.id_number = idNumber; payload.id_type = idType }

      const res = await API.post(`/bookings/${booking.id}/check-in/`, payload)
      setApprovedBookings(prev => prev.filter(b => b.id !== booking.id))
      setResult(res.data)
      fetchApproved()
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
      // Step 1: Create booking (status: pending)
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

      // Step 2: Approve immediately (walk-in = present at desk, no review needed)
      await API.post(`/bookings/${bookingId}/approve/`)

      // Step 3: Check in
      const payload: any = { payment_method: formData.paymentMethod, currency: 'USD' }
      if (formData.advancePayment && parseFloat(formData.advancePayment) > 0) {
        payload.advance_payment = parseFloat(formData.advancePayment)
      }
      if (formData.idNumber) { payload.id_number = formData.idNumber; payload.id_type = formData.idType }

      const checkinRes = await API.post(`/bookings/${bookingId}/check-in/`, payload)
      setResult(checkinRes.data)
      setFormData({
        fullName: '', phone: '', email: '', roomId: '',
        checkInDate: new Date().toISOString().slice(0, 10),
        checkOutDate: '', guestsCount: '1', paymentMethod: 'cash', advancePayment: '',
        idType: 'id_card', idNumber: '',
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
        <p className="text-sm text-text-secondary">Check in approved reservations or register a walk-in</p>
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
        {(['approved', 'walkin'] as const).map(t => (
          <button key={t} onClick={() => { setTab(t); setResult(null); setError('') }}
            className={`px-6 py-2.5 text-sm font-semibold capitalize rounded-t-lg transition-colors
              ${tab === t ? 'bg-white border border-b-white border-border text-primary -mb-px' : 'text-text-secondary hover:text-text-primary'}`}>
            {t === 'approved' ? `Approved Reservations (${approvedBookings.length})` : 'Walk-In'}
          </button>
        ))}
      </div>

      {/* Approved Reservations Tab */}
      {tab === 'approved' && (
        <div className="space-y-4">
          {loadingApproved ? (
            <p className="text-sm text-text-secondary py-8 text-center">Loading approved reservations...</p>
          ) : approvedBookings.length === 0 ? (
            <div className="text-center py-16 rounded-xl border border-border bg-white">
              <p className="text-text-secondary font-medium">No approved reservations pending check-in</p>
              <p className="text-sm text-text-secondary mt-1">Approve reservations first, or use Walk-In for guests arriving without a reservation.</p>
            </div>
          ) : (
            approvedBookings.map(booking => (
              <div key={booking.id} className="rounded-xl border border-border bg-white p-5">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-text-primary">{booking.guestInfo?.name || '—'}</span>
                      <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-green-100 text-green-700">
                        Approved
                      </span>
                    </div>
                    <p className="text-sm text-text-secondary">{booking.guestInfo?.email} &nbsp;·&nbsp; {booking.guestInfo?.phone}</p>
                    <p className="text-sm font-medium text-text-primary">
                      Room <strong>{booking.roomDetails?.roomNumber || '—'}</strong>
                      {booking.roomDetails?.roomTypeDetails && ` — ${booking.roomDetails.roomTypeDetails.name}`}
                    </p>
                    <p className="text-sm text-text-secondary">
                      Expected: <strong>{booking.checkInDate}</strong> → <strong>{booking.checkOutDate}</strong>
                      &nbsp;·&nbsp; Ref: <span className="font-mono text-primary">{booking.bookingReference}</span>
                    </p>
                  </div>

                  {/* ID + advance payment + check-in */}
                  <div className="flex flex-col gap-2 min-w-[240px]">
                    <div className="flex gap-2">
                      <select
                        value={idTypeMap[booking.id] || 'id_card'}
                        onChange={e => setIdTypeMap(prev => ({ ...prev, [booking.id]: e.target.value }))}
                        className="px-2 py-2 border border-border rounded-lg text-xs focus:outline-none focus:border-primary flex-shrink-0">
                        <option value="id_card">ID Card</option>
                        <option value="passport">Passport</option>
                      </select>
                      <input
                        type="text"
                        placeholder="ID / Passport number"
                        value={idNumberMap[booking.id] || ''}
                        onChange={e => setIdNumberMap(prev => ({ ...prev, [booking.id]: e.target.value }))}
                        className="flex-1 px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:border-primary"
                      />
                    </div>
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
                      onClick={() => handleApprovedCheckIn(booking)}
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
              {/* ID collection at actual arrival */}
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">ID Type</label>
                <select value={formData.idType}
                  onChange={e => setFormData({ ...formData, idType: e.target.value })}
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:border-primary">
                  <option value="id_card">ID Card</option>
                  <option value="passport">Passport</option>
                </select>
              </div>
              <Input label="ID / Passport Number" type="text" value={formData.idNumber}
                onChange={e => setFormData({ ...formData, idNumber: e.target.value })}
                placeholder="Enter ID or passport number" />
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
                      idType: 'id_card', idNumber: '',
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
