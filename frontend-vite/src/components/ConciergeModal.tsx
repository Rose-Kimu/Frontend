import { useState } from 'react'
import { FaTimes, FaConciergeBell } from 'react-icons/fa'

interface ConciergeModalProps {
  isOpen: boolean
  onClose: () => void
  roomNumber: string
  onSubmit: (request: any) => void
}

export default function ConciergeModal({ isOpen, onClose, roomNumber, onSubmit }: ConciergeModalProps) {
  const [requestType, setRequestType] = useState('')
  const [message, setMessage] = useState('')
  const [urgency, setUrgency] = useState('normal')

  if (!isOpen) return null

  const requestTypes = [
    { id: 'restaurant', label: 'Restaurant Reservation', icon: '🍽️' },
    { id: 'transport', label: 'Transportation', icon: '🚗' },
    { id: 'tour', label: 'Tour Booking', icon: '🗺️' },
    { id: 'tickets', label: 'Event Tickets', icon: '🎫' },
    { id: 'shopping', label: 'Shopping Assistance', icon: '🛍️' },
    { id: 'spa', label: 'Spa Appointment', icon: '💆' },
    { id: 'recommendations', label: 'Local Recommendations', icon: '⭐' },
    { id: 'other', label: 'Other Request', icon: '💬' },
  ]

  const handleSubmit = () => {
    onSubmit({
      requestType,
      message,
      urgency,
      roomNumber
    })

    setRequestType('')
    setMessage('')
    setUrgency('normal')
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center">
              <FaConciergeBell size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Concierge Service</h2>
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
          {/* Request Type Selection */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-900 mb-3">
              What can we help you with?
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {requestTypes.map(type => (
                <button
                  key={type.id}
                  onClick={() => setRequestType(type.id)}
                  className={`p-4 rounded-lg border-2 text-center transition-all ${
                    requestType === type.id
                      ? 'border-primary bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="text-3xl mb-2">{type.icon}</div>
                  <p className="text-xs font-semibold text-gray-900">{type.label}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Message */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Tell us more about your request
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Please provide details about what you need..."
              rows={5}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-100"
            />
            <p className="text-xs text-gray-500 mt-2">
              Include any specific preferences, dates, times, or special requirements
            </p>
          </div>

          {/* Urgency */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-900 mb-3">
              When do you need this?
            </label>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => setUrgency('flexible')}
                className={`p-3 rounded-lg border-2 text-center transition-all ${
                  urgency === 'flexible'
                    ? 'border-primary bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <p className="font-semibold text-gray-900 text-sm">Flexible</p>
                <p className="text-xs text-gray-600 mt-1">No rush</p>
              </button>
              <button
                onClick={() => setUrgency('normal')}
                className={`p-3 rounded-lg border-2 text-center transition-all ${
                  urgency === 'normal'
                    ? 'border-primary bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <p className="font-semibold text-gray-900 text-sm">Soon</p>
                <p className="text-xs text-gray-600 mt-1">Within today</p>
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

          {/* Info Box */}
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <p className="text-sm text-gray-700">
              <strong className="text-purple-900">Our concierge team is here to help!</strong>
              <br />
              We'll respond to your request within 30 minutes. For immediate assistance, please call extension 3 or visit the concierge desk in the lobby.
            </p>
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
            disabled={!requestType || !message}
            className="flex-1 px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Submit Request
          </button>
        </div>
      </div>
    </div>
  )
}
