import { useState } from 'react'
import Input from '../components/Input'
import Button from '../components/Button'
import PaymentModal, { PaymentData } from '../components/PaymentModal'

export default function CheckOut() {
  const [roomNumber, setRoomNumber] = useState('')
  const [guestData, setGuestData] = useState<any>(null)
  const [showPaymentModal, setShowPaymentModal] = useState(false)

  const handleSearch = () => {
    // TODO: Fetch from backend
    setGuestData({
      name: 'John Doe',
      roomNumber: '101',
      checkInDate: '2026-03-01',
      nights: 1,
      ratePerNight: 100,
      roomCharges: 100,
      services: [
        { type: 'Food', amount: 25 },
        { type: 'Laundry', amount: 15 }
      ],
      advancePayment: 50,
      total: 90
    })
  }

  const handleCheckOut = () => {
    setShowPaymentModal(true)
  }

  const handlePaymentComplete = (paymentData: PaymentData) => {
    console.log('Payment completed:', paymentData)
    alert(`Payment successful via ${paymentData.method.toUpperCase()}!\nAmount: $${paymentData.amount}\nTransaction ID: ${paymentData.transactionId}`)
    setGuestData(null)
    setRoomNumber('')
    setShowPaymentModal(false)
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
              placeholder="Enter Room Number"
              value={roomNumber}
              onChange={(e) => setRoomNumber(e.target.value)}
            />
          </div>
          <div className="w-32">
            <Button onClick={handleSearch}>
              Search
            </Button>
          </div>
        </div>
      </div>

      {guestData && (
        <div className="rounded-xl border border-border p-6">
          <h2 className="text-xl font-bold text-text-primary mb-6">Guest Information</h2>
          
          <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
              <p className="text-sm text-text-secondary mb-1">Guest Name</p>
              <p className="font-semibold text-text-primary">{guestData.name}</p>
            </div>
            <div>
              <p className="text-sm text-text-secondary mb-1">Room Number</p>
              <p className="font-semibold text-text-primary">{guestData.roomNumber}</p>
            </div>
            <div>
              <p className="text-sm text-text-secondary mb-1">Check-in Date</p>
              <p className="font-semibold text-text-primary">{guestData.checkInDate}</p>
            </div>
            <div>
              <p className="text-sm text-text-secondary mb-1">Nights Stayed</p>
              <p className="font-semibold text-text-primary">{guestData.nights}</p>
            </div>
          </div>

          <div className="border-t border-border pt-6">
            <h3 className="text-lg font-bold text-text-primary mb-4">Billing Summary</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">Room Charges ({guestData.nights} nights × ${guestData.ratePerNight})</span>
                <span className="font-semibold text-text-primary">${guestData.roomCharges}</span>
              </div>
              {guestData.services.map((service: any, idx: number) => (
                <div key={idx} className="flex justify-between text-sm">
                  <span className="text-text-secondary">{service.type}</span>
                  <span className="font-semibold text-text-primary">${service.amount}</span>
                </div>
              ))}
              <div className="flex justify-between text-sm text-red-600">
                <span>Advance Payment</span>
                <span className="font-semibold">-${guestData.advancePayment}</span>
              </div>
              <div className="flex justify-between text-lg font-bold border-t border-border pt-3">
                <span className="text-text-primary">Total Outstanding</span>
                <span className="text-primary">${guestData.total}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex gap-4">
            <div className="w-48">
              <Button onClick={handleCheckOut}>
                Process Payment
              </Button>
            </div>
            <div className="w-32">
              <Button variant="secondary" onClick={() => setGuestData(null)}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {guestData && (
        <PaymentModal
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          amount={guestData.total}
          guestName={guestData.name}
          bookingId={`ROOM-${guestData.roomNumber}`}
          onPaymentComplete={handlePaymentComplete}
        />
      )}
    </div>
  )
}
