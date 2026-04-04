import { useState } from 'react'
import Input from '../components/Input'
import Button from '../components/Button'
import { API } from '../context/AuthContext'

export default function CheckOut() {
  const [roomNumber, setRoomNumber] = useState('')
  const [booking, setBooking] = useState<any>(null)
  const [invoice, setInvoice] = useState<any>(null)
  const [searching, setSearching] = useState(false)
  const [processingCheckout, setProcessingCheckout] = useState(false)
  const [error, setError] = useState('')

  const handleSearch = async () => {
    if (!roomNumber.trim()) { alert('Please enter a room number.'); return }
    setSearching(true)
    setBooking(null)
    setInvoice(null)
    setError('')
    try {
      const res = await API.get('/bookings/')
      const bookings = Array.isArray(res.data) ? res.data : (res.data.results || res.data.data || [])
      const found = bookings.find((b: any) =>
        b.status === 'checked_in' && b.roomDetails?.roomNumber === roomNumber.trim()
      )
      if (!found) {
        setError(`No active check-in found for Room ${roomNumber}.`)
      } else {
        setBooking(found)
      }
    } catch (err: any) {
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
      alert(`Error: ${msg}`)
    } finally {
      setProcessingCheckout(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary mb-1">Guest Check-Out</h1>
        <p className="text-sm text-text-secondary">
          Process guest checkout and generate final bill
        </p>
      </div>

      <div className="rounded-xl border border-border p-6">
        <div className="flex gap-4">
          <div className="flex-1">
            <Input
              placeholder="Enter Room Number (e.g. 101)"
              value={roomNumber}
              onChange={(e) => setRoomNumber(e.target.value)}
            />
          </div>
          <div className="w-32">
            <Button onClick={handleSearch} disabled={searching}>
              {searching ? 'Searching...' : 'Search'}
            </Button>
          </div>
        </div>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </div>

      {booking && !invoice && (
        <div className="rounded-xl border border-border p-6">
          <h2 className="text-xl font-bold text-text-primary mb-6">Guest Information</h2>

          <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
              <p className="text-sm text-text-secondary mb-1">Guest Name</p>
              <p className="font-semibold text-text-primary">{booking.guestInfo?.name || '—'}</p>
            </div>
            <div>
              <p className="text-sm text-text-secondary mb-1">Room Number</p>
              <p className="font-semibold text-text-primary">{booking.roomDetails?.roomNumber || roomNumber}</p>
            </div>
            <div>
              <p className="text-sm text-text-secondary mb-1">Booking Reference</p>
              <p className="font-semibold text-text-primary">{booking.bookingReference}</p>
            </div>
            <div>
              <p className="text-sm text-text-secondary mb-1">Check-in Date</p>
              <p className="font-semibold text-text-primary">{booking.checkInDate}</p>
            </div>
            <div>
              <p className="text-sm text-text-secondary mb-1">Scheduled Check-out</p>
              <p className="font-semibold text-text-primary">{booking.checkOutDate}</p>
            </div>
            <div>
              <p className="text-sm text-text-secondary mb-1">Amount Paid So Far</p>
              <p className="font-semibold text-green-600">${booking.amountPaid}</p>
            </div>
          </div>

          <div className="flex gap-4 mt-4">
            <div className="w-48">
              <Button onClick={handleCheckOut} disabled={processingCheckout}>
                {processingCheckout ? 'Processing...' : 'Process Check-Out'}
              </Button>
            </div>
            <div className="w-32">
              <Button variant="secondary" onClick={() => { setBooking(null); setRoomNumber('') }}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {invoice && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-6">
          <h2 className="text-xl font-bold text-green-800 mb-6">Check-Out Complete — Final Invoice</h2>

          <div className="border-t border-green-200 pt-4">
            <div className="space-y-3">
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
          </div>

          <div className="mt-6">
            <Button
              variant="secondary"
              onClick={() => { setInvoice(null); setRoomNumber('') }}
            >
              Process Another
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
