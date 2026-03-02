import { useState } from 'react'
import Input from '../components/Input'
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'
import { canPerformAction } from '../utils/permissions'

export default function Reservations() {
  const { user } = useAuth()
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    guestName: '',
    phone: '',
    roomNumber: '',
    arrivalDate: '',
    departureDate: '',
    advancePayment: '',
  })

  const canCreate = canPerformAction('Reservations', 'CREATE', user?.role)
  const canModify = canPerformAction('Reservations', 'MODIFY', user?.role)
  const canDelete = canPerformAction('Reservations', 'DELETE', user?.role)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // TODO: Submit to backend
    alert('Reservation created successfully!')
    setShowForm(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-text-primary mb-1">Reservation Management</h1>
          <p className="text-sm text-text-secondary">
            Manage advance bookings and reservations
          </p>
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
                onChange={(e) => setFormData({...formData, guestName: e.target.value})}
                placeholder="Enter guest name"
                required
              />
              <Input
                label="Phone *"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                placeholder="Enter phone number"
                required
              />
              <Input
                label="Room Number *"
                value={formData.roomNumber}
                onChange={(e) => setFormData({...formData, roomNumber: e.target.value})}
                placeholder="e.g., 101"
                required
              />
              <Input
                label="Advance Payment"
                type="number"
                value={formData.advancePayment}
                onChange={(e) => setFormData({...formData, advancePayment: e.target.value})}
                placeholder="Enter amount"
              />
              <Input
                label="Arrival Date *"
                type="date"
                value={formData.arrivalDate}
                onChange={(e) => setFormData({...formData, arrivalDate: e.target.value})}
                required
              />
              <Input
                label="Departure Date *"
                type="date"
                value={formData.departureDate}
                onChange={(e) => setFormData({...formData, departureDate: e.target.value})}
                required
              />
            </div>
            <div className="w-48">
              <Button type="submit">
                Create Reservation
              </Button>
            </div>
          </form>
        </div>
      )}

      <div className="rounded-xl border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-input-bg text-left">
            <tr>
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
            <tr className="border-t border-border">
              <td className="px-4 py-3 text-text-primary">Jane Smith</td>
              <td className="px-4 py-3 text-text-secondary">103</td>
              <td className="px-4 py-3 text-text-secondary">2026-03-05</td>
              <td className="px-4 py-3 text-text-secondary">2026-03-08</td>
              <td className="px-4 py-3">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800">
                  Confirmed
                </span>
              </td>
              {(canModify || canDelete) && (
                <td className="px-4 py-3 text-right">
                  {canModify && (
                    <button className="text-primary hover:underline mr-3 text-sm font-medium">Check In</button>
                  )}
                  {canDelete && (
                    <button className="text-red-600 hover:underline text-sm font-medium">Cancel</button>
                  )}
                </td>
              )}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
