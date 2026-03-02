import { useState } from 'react'
import Input from '../components/Input'
import Select from '../components/Select'
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'
import { canPerformAction } from '../utils/permissions'

export default function Services() {
  const { user } = useAuth()
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    roomNumber: '',
    serviceType: 'Food',
    description: '',
    amount: '',
  })

  const canCreate = canPerformAction('Services', 'CREATE', user?.role)

  const serviceTypes = [
    { value: 'Food', label: 'Food & Beverages' },
    { value: 'Laundry', label: 'Laundry Service' },
    { value: 'Room Service', label: 'Room Service' },
    { value: 'Spa', label: 'Spa & Wellness' },
    { value: 'Transport', label: 'Transportation' },
    { value: 'Other', label: 'Other Services' },
  ]

  const services = [
    { id: '1', roomNumber: '101', serviceType: 'Food', description: 'Breakfast - Continental', amount: 25, date: '2026-03-02', status: 'Completed' },
    { id: '2', roomNumber: '102', serviceType: 'Laundry', description: '5 items - Express', amount: 15, date: '2026-03-02', status: 'Pending' },
    { id: '3', roomNumber: '103', serviceType: 'Spa', description: 'Massage - 60 min', amount: 80, date: '2026-03-01', status: 'Completed' },
  ]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    alert('Service added successfully!')
    setShowForm(false)
    setFormData({ roomNumber: '', serviceType: 'Food', description: '', amount: '' })
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-text-primary mb-1">Room Services</h1>
          <p className="text-sm text-text-secondary">
            Track and manage guest services and charges
          </p>
        </div>
        {canCreate && (
          <div className="w-48">
            <Button onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : 'Add Service'}
            </Button>
          </div>
        )}
      </div>

      {showForm && canCreate && (
        <div className="rounded-xl border border-border p-6">
          <h2 className="text-lg font-bold text-text-primary mb-4">Add Service</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Room Number *"
                value={formData.roomNumber}
                onChange={(e) => setFormData({...formData, roomNumber: e.target.value})}
                placeholder="e.g., 101"
                required
              />
              <Select
                label="Service Type *"
                value={formData.serviceType}
                onChange={(e) => setFormData({...formData, serviceType: e.target.value})}
                options={serviceTypes}
              />
              <Input
                label="Description *"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Service details"
                required
              />
              <Input
                label="Amount *"
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData({...formData, amount: e.target.value})}
                placeholder="Enter amount"
                required
              />
            </div>
            <div className="w-48">
              <Button type="submit">Add Service</Button>
            </div>
          </form>
        </div>
      )}

      <div className="rounded-xl border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-input-bg text-left">
            <tr>
              <th className="px-4 py-3 font-semibold text-text-primary">Room</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Service Type</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Description</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Amount</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Date</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Status</th>
            </tr>
          </thead>
          <tbody>
            {services.map((service) => (
              <tr key={service.id} className="border-t border-border">
                <td className="px-4 py-3 font-semibold text-text-primary">{service.roomNumber}</td>
                <td className="px-4 py-3 text-text-secondary">{service.serviceType}</td>
                <td className="px-4 py-3 text-text-secondary">{service.description}</td>
                <td className="px-4 py-3 text-text-primary font-semibold">${service.amount}</td>
                <td className="px-4 py-3 text-text-secondary">{service.date}</td>
                <td className="px-4 py-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    service.status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {service.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
