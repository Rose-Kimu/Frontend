import { useState } from 'react'
import Input from '../components/Input'
import Button from '../components/Button'
import { API } from '../context/AuthContext'

export default function CheckOut() {
  const [roomNumber, setRoomNumber] = useState('')
  const [booking, setBooking] = useState<any>(null)
  const [serviceItems, setServiceItems] = useState<any[]>([])
  const [invoice, setInvoice] = useState<any>(null)
  const [searching, setSearching] = useState(false)
  const [processingCheckout, setProcessingCheckout] = useState(false)
  const [error, setError] = useState('')

  const handleSearch = async () => {
    if (!roomNumber.trim()) { setError('Please enter a room number.'); return }
    setSearching(true)
    setBooking(null)
    setServiceItems([])
    setInvoice(null)
    setError('')
    try {
      // Use dedicated endpoint — returns only checked-in guests
      const [bookingsRes, servicesRes] = await Promise.all([
        API.get('/bookings/active-stays/'),
        API.get('/services/'),
      ])
      const bookings = Array.isArray(bookingsRes.data) ? bookingsRes.data : (bookingsRes.data.results || bookingsRes.data.data || [])
      const found = bookings.find((b: any) =>
        b.roomDetails?.roomNumber === roomNumber.trim()
      )
      if (!found) {
        setError(`No active check-in found for Room ${roomNumber}. Make sure the guest is checked in.`)
      } else {
        setBooking(found)
        const allServices = Array.isArray(servicesRes.data) ? servicesRes.data : (servicesRes.data.results || servicesRes.data.data || [])
        const bookingServices = allServices.filter((s: any) =>
          s.bookingId === found.id || s.booking === found.id || s.room === found.room
        )
        setServiceItems(bookingServices)
      }
    } catch {
      setError('Failed to search bookings. Please try again.')
    } finally {
      setSearching(false)
    }
  }

  const handleCheckOut = async () => {
    if (!booking) return
    setProcessingCheckout(true)
    try {
      const res = await API.post(`/bookings/${booking.id}/check-out/`)
      setInvoice(res.data.invoice)
      setBooking(null)
    } catch (err: any) {
      const msg = err.response?.data?.error || err.response?.data?.detail || 'Check-out failed.'
      setError(msg)
    } finally {
      setProcessingCheckout(false)
    }
  }

  const serviceTotal = serviceItems.reduce((sum, s) => sum + parseFloat(s.cost || '0'), 0)

  // Calendar-date based nights — same formula as backend.
  // Early checkout: charge actual nights. On-time/late: charge booked nights.
  // Always charge actual nights stayed — early, on-time, or late. No cap.
  const actualNights = (() => {
    const checkInStr = booking?.actualCheckInTime || booking?.checkInDate
    if (!checkInStr) return 1
    const toDateOnly = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
    const checkInDay = toDateOnly(new Date(checkInStr))
    const todayDay = toDateOnly(new Date())
    const nights = Math.round((todayDay.getTime() - checkInDay.getTime()) / (1000 * 3600 * 24))
    return Math.max(1, nights)
  })()
  const pricePerNight = parseFloat(booking?.roomDetails?.roomTypeDetails?.pricePerNight || '0')
  const roomChargesEstimate = pricePerNight * actualNights
  const amountPaid = parseFloat(booking?.amountPaid || '0')
  const totalEstimate = roomChargesEstimate + serviceTotal
  const balanceDue = Math.max(0, totalEstimate - amountPaid)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary mb-1">Guest Check-Out</h1>
        <p className="text-sm text-text-secondary">Process guest checkout and generate final bill</p>
      </div>

      <div className="rounded-xl border border-border bg-white p-6">
        <div className="flex gap-4">
          <div className="flex-1">
            <Input
              placeholder="Enter Room Number (e.g. 101)"
              value={roomNumber}
              onChange={e => { setRoomNumber(e.target.value); setError('') }}
              onKeyDown={(e: React.KeyboardEvent) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <div className="w-32">
            <Button onClick={handleSearch} disabled={searching}>
              {searching ? 'Searching...' : 'Search'}
            </Button>
          </div>
        </div>
        {error && (
          <div className="mt-3 flex items-center gap-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
            <span>✕</span> {error}
          </div>
        )}
      </div>

      {booking && !invoice && (
        <div className="rounded-xl border border-border bg-white p-6 space-y-6">
          <h2 className="text-xl font-bold text-text-primary">Guest Information</h2>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-text-secondary mb-0.5">Guest Name</p>
              <p className="font-semibold text-text-primary">{booking.guestInfo?.name || '—'}</p>
            </div>
            <div>
              <p className="text-text-secondary mb-0.5">Room Number</p>
              <p className="font-semibold text-text-primary">{booking.roomDetails?.roomNumber || roomNumber}</p>
            </div>
            <div>
              <p className="text-text-secondary mb-0.5">Booking Reference</p>
              <p className="font-semibold font-mono text-primary">{booking.bookingReference}</p>
            </div>
            <div>
              <p className="text-text-secondary mb-0.5">Check-in Date</p>
              <p className="font-semibold text-text-primary">{booking.checkInDate}</p>
            </div>
            <div>
              <p className="text-text-secondary mb-0.5">Scheduled Check-out</p>
              <p className="font-semibold text-text-primary">{booking.checkOutDate}</p>
            </div>
            <div>
              <p className="text-text-secondary mb-0.5">Amount Paid So Far</p>
              <p className="font-semibold text-green-600">${booking.amountPaid}</p>
            </div>
          </div>

          {/* Full Bill Summary */}
          <div>
            <h3 className="text-sm font-semibold text-text-primary mb-3">Bill Summary</h3>
            <div className="rounded-lg border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-border">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-text-secondary uppercase">Item</th>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-text-secondary uppercase">Details</th>
                    <th className="px-4 py-2 text-right text-xs font-semibold text-text-secondary uppercase">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {/* Room charge row */}
                  <tr className="bg-blue-50">
                    <td className="px-4 py-3 font-semibold text-text-primary">
                      Room Charge
                    </td>
                    <td className="px-4 py-3 text-text-secondary">
                      {booking?.roomDetails?.roomTypeDetails?.name || '—'} · {actualNights} night{actualNights !== 1 ? 's' : ''} × ${pricePerNight.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-text-primary">
                      ${roomChargesEstimate.toFixed(2)}
                    </td>
                  </tr>

                  {/* Service rows */}
                  {serviceItems.map((s: any) => (
                    <tr key={s.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 capitalize text-text-primary">
                        {(s.serviceType || s.service_type || '').replace('_', ' ')}
                      </td>
                      <td className="px-4 py-3 text-text-secondary font-mono text-xs">
                        {s.requestNumber || s.request_number}
                        <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-semibold
                          ${s.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {s.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold">${parseFloat(s.cost || '0').toFixed(2)}</td>
                    </tr>
                  ))}

                  {/* Subtotal */}
                  <tr className="bg-gray-50 font-semibold border-t-2 border-border">
                    <td colSpan={2} className="px-4 py-3 text-text-primary">Total Charges</td>
                    <td className="px-4 py-3 text-right">${totalEstimate.toFixed(2)}</td>
                  </tr>

                  {/* Amount paid */}
                  <tr>
                    <td colSpan={2} className="px-4 py-3 text-green-700 font-medium">Amount Already Paid</td>
                    <td className="px-4 py-3 text-right font-semibold text-green-700">-${amountPaid.toFixed(2)}</td>
                  </tr>

                  {/* Balance due */}
                  <tr className="bg-primary text-white font-bold text-base">
                    <td colSpan={2} className="px-4 py-3">Balance Due</td>
                    <td className="px-4 py-3 text-right">${balanceDue.toFixed(2)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-text-secondary mt-2">* Room charges calculated from actual check-in time to now. Final amount confirmed by backend at checkout.</p>
          </div>

          <div className="flex gap-4">
            <div className="w-52">
              <Button onClick={handleCheckOut} disabled={processingCheckout}>
                {processingCheckout ? 'Processing...' : 'Process Check-Out'}
              </Button>
            </div>
            <div className="w-32">
              <Button variant="secondary" onClick={() => { setBooking(null); setServiceItems([]); setRoomNumber('') }}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {invoice && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white font-bold">✓</div>
            <h2 className="text-xl font-bold text-green-800">Check-Out Complete — Final Invoice</h2>
          </div>

          <div className="space-y-3 border-t border-green-200 pt-4">
            <div className="flex justify-between text-sm">
              <span className="text-text-secondary">Nights Stayed</span>
              <span className="font-semibold text-text-primary">{invoice.nightsStayed}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-text-secondary">Room Charges</span>
              <span className="font-semibold text-text-primary">${invoice.roomCharges}</span>
            </div>
            {invoice.serviceCharges > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">Service Charges</span>
                <span className="font-semibold text-text-primary">${invoice.serviceCharges}</span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-text-secondary">Total Amount</span>
              <span className="font-semibold text-text-primary">${invoice.totalAmount}</span>
            </div>
            <div className="flex justify-between text-sm text-green-700">
              <span>Advance Paid</span>
              <span className="font-semibold">-${invoice.advancePaid}</span>
            </div>
            <div className="flex justify-between text-lg font-bold border-t border-green-300 pt-3">
              <span className="text-text-primary">Balance Due</span>
              <span className={invoice.balanceDue > 0 ? 'text-red-600' : 'text-green-600'}>
                ${invoice.balanceDue}
              </span>
            </div>
          </div>

          <div className="mt-6">
            <Button variant="secondary" onClick={() => { setInvoice(null); setRoomNumber(''); setServiceItems([]) }}>
              Process Another
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
