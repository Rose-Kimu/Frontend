import { useState } from 'react'
import { FaTimes, FaBroom } from 'react-icons/fa'

interface HousekeepingModalProps {
  isOpen: boolean
  onClose: () => void
  roomNumber: string
  onSubmit: (request: any) => void
}

export default function HousekeepingModal({ isOpen, onClose, roomNumber, onSubmit }: HousekeepingModalProps) {
  const [serviceType, setServiceType] = useState<string[]>([])
  const [urgency, setUrgency] = useState('normal')
  const [notes, setNotes] = useState('')

  if (!isOpen) return null

  const services = [
    { id: 'full-cleaning', label: 'Full Room Cleaning', description: 'Complete room cleaning service' },
    { id: 'bed-making', label: 'Bed Making', description: 'Fresh linens and bed arrangement' },
    { id: 'towels', label: 'Fresh Towels', description: 'Replace used towels' },
    { id: 'toiletries', label: 'Toiletries Refill', description: 'Shampoo, soap, etc.' },
    { id: 'trash', label: 'Trash Removal', description: 'Empty waste bins' },
    { id: 'vacuum', label: 'Vacuum/Sweep', description: 'Floor cleaning' },
  ]

  const toggleService = (serviceId: string) => {
    setServiceType(prev =>
      prev.includes(serviceId)
        ? prev.filter(id => id !== serviceId)
        : [...prev, serviceId]
    )
  }

  const handleSubmit = () => {
    onSubmit({
      services: serviceType,
      urgency,
      notes,
      roomNumber
    })

    setServiceType([])
    setUrgency('normal')
    setNotes('')
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-green-100 text-green-600 flex items-center justify-center">
              <FaBroom size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Housekeeping Request</h2>
              <p className="text-sm text-gray-600">Room {roomNumber}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors"
          >
            <FaTimes className="text-gray-600" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Service Selection */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-900 mb-3">
              Select Services Needed
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {services.map(service => (
                <button
                  key={service.id}
                  onClick={() => toggleService(service.id)}
                  className={`p-4 rounded-lg border-2 text-left transition-all ${
                    serviceType.includes(service.id)
                      ? 'border-primary bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${
                      serviceType.includes(service.id)
                        ? 'border-primary bg-primary'
                        : 'border-gray-300'
                    }`}>
                      {serviceType.includes(service.id) && (
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{service.label}</p>
                      <p className="text-xs text-gray-600 mt-1">{service.description}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Urgency */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-900 mb-3">
              Urgency Level
            </label>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => setUrgency('low')}
                className={`p-3 rounded-lg border-2 text-center transition-all ${
                  urgency === 'low'
                    ? 'border-primary bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <p className="font-semibold text-gray-900 text-sm">Low</p>
                <p className="text-xs text-gray-600 mt-1">When convenient</p>
              </button>
              <button
                onClick={() => setUrgency('normal')}
                className={`p-3 rounded-lg border-2 text-center transition-all ${
                  urgency === 'normal'
                    ? 'border-primary bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <p className="font-semibold text-gray-900 text-sm">Normal</p>
                <p className="text-xs text-gray-600 mt-1">Within 2 hours</p>
              </button>
              <button
                onClick={() => setUrgency('urgent')}
                className={`p-3 rounded-lg border-2 text-center transition-all ${
                  urgency === 'urgent'
                    ? 'border-red-500 bg-red-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <p className="font-semibold text-gray-900 text-sm">Urgent</p>
                <p className="text-xs text-gray-600 mt-1">ASAP</p>
              </button>
            </div>
          </div>

          {/* Additional Notes */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Additional Notes (Optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any specific instructions or preferences..."
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-white transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={serviceType.length === 0}
            className="flex-1 px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Submit Request
          </button>
        </div>
      </div>
    </div>
  )
}
