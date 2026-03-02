import { useState } from 'react'
import Input from '../components/Input'
import Select from '../components/Select'
import Button from '../components/Button'

export default function CheckIn() {
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    idNumber: '',
    roomNumber: '',
    ratePerNight: '',
    paymentMethod: 'Cash',
    advancePayment: '',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // TODO: Submit to backend API
    console.log('Check-in data:', formData)
    alert('Guest checked in successfully!')
  }

  const paymentMethods = [
    { value: 'Cash', label: 'Cash' },
    { value: 'Mobile Money', label: 'Mobile Money' },
    { value: 'Bank', label: 'Bank Transfer' },
    { value: 'Credit Card', label: 'Credit Card' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary mb-1">Guest Check-In</h1>
        <p className="text-sm text-text-secondary">
          Record guest information and assign rooms
        </p>
      </div>
      
      <div className="rounded-xl border border-border p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Full Name *"
              type="text"
              value={formData.fullName}
              onChange={(e) => setFormData({...formData, fullName: e.target.value})}
              placeholder="Enter full name"
              required
            />

            <Input
              label="Phone Number *"
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
              placeholder="Enter phone number"
              required
            />

            <Input
              label="Email Address"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              placeholder="guest@example.com"
            />

            <Input
              label="ID/Passport Number *"
              type="text"
              value={formData.idNumber}
              onChange={(e) => setFormData({...formData, idNumber: e.target.value})}
              placeholder="Enter ID or passport number"
              required
            />

            <Input
              label="Room Number *"
              type="text"
              value={formData.roomNumber}
              onChange={(e) => setFormData({...formData, roomNumber: e.target.value})}
              placeholder="e.g., 101"
              required
            />

            <Input
              label="Rate Per Night *"
              type="number"
              value={formData.ratePerNight}
              onChange={(e) => setFormData({...formData, ratePerNight: e.target.value})}
              placeholder="Enter rate"
              required
            />

            <Select
              label="Payment Method *"
              value={formData.paymentMethod}
              onChange={(e) => setFormData({...formData, paymentMethod: e.target.value})}
              options={paymentMethods}
            />

            <Input
              label="Advance Payment"
              type="number"
              value={formData.advancePayment}
              onChange={(e) => setFormData({...formData, advancePayment: e.target.value})}
              placeholder="Enter advance amount"
            />
          </div>

          <div className="flex gap-4 pt-4">
            <div className="w-48">
              <Button type="submit">
                Check In Guest
              </Button>
            </div>
            <div className="w-48">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setFormData({
                  fullName: '', phone: '', email: '', idNumber: '',
                  roomNumber: '', ratePerNight: '', paymentMethod: 'Cash', advancePayment: ''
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
