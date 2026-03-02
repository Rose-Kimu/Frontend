import { useState } from 'react'
import { FaTimes, FaTshirt, FaPlus, FaMinus } from 'react-icons/fa'

interface LaundryModalProps {
  isOpen: boolean
  onClose: () => void
  roomNumber: string
  onSubmit: (request: any) => void
}

export default function LaundryModal({ isOpen, onClose, roomNumber, onSubmit }: LaundryModalProps) {
  const [items, setItems] = useState<{ [key: string]: number }>({})
  const [serviceType, setServiceType] = useState('standard')
  const [pickupTime, setPickupTime] = useState('')
  const [notes, setNotes] = useState('')

  if (!isOpen) return null

  const laundryItems = [
    { id: 'shirt', name: 'Shirt', price: 3 },
    { id: 'pants', name: 'Pants/Trousers', price: 4 },
    { id: 'dress', name: 'Dress', price: 6 },
    { id: 'suit', name: 'Suit', price: 12 },
    { id: 'underwear', name: 'Underwear', price: 2 },
    { id: 'socks', name: 'Socks (pair)', price: 2 },
    { id: 'towel', name: 'Towel', price: 3 },
    { id: 'bedsheet', name: 'Bed Sheet', price: 5 },
  ]

  const serviceTypes = [
    { id: 'standard', name: 'Standard', time: '24 hours', price: 1 },
    { id: 'express', name: 'Express', time: '6 hours', price: 1.5 },
    { id: 'same-day', name: 'Same Day', time: '4 hours', price: 2 },
  ]

  const addItem = (itemId: string) => {
    setItems(prev => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) + 1
    }))
  }

  const removeItem = (itemId: string) => {
    setItems(prev => {
      const newItems = { ...prev }
      if (newItems[itemId] > 1) {
        newItems[itemId]--
      } else {
        delete newItems[itemId]
      }
      return newItems
    })
  }

  const calculateTotal = () => {
    const itemsTotal = Object.entries(items).reduce((total, [itemId, quantity]) => {
      const item = laundryItems.find(i => i.id === itemId)
      return total + (item?.price || 0) * quantity
    }, 0)

    const service = serviceTypes.find(s => s.id === serviceType)
    return itemsTotal * (service?.price || 1)
  }

  const handleSubmit = () => {
    const selectedItems = Object.entries(items).map(([itemId, quantity]) => {
      const item = laundryItems.find(i => i.id === itemId)
      return {
        ...item,
        quantity
      }
    })

    onSubmit({
      items: selectedItems,
      serviceType,
      pickupTime,
      notes,
      total: calculateTotal(),
      roomNumber
    })

    setItems({})
    setServiceType('standard')
    setPickupTime('')
    setNotes('')
    onClose()
  }

  const hasItems = Object.keys(items).length > 0

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
              <FaTshirt size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Laundry Service</h2>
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
          {/* Service Type Selection */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-900 mb-3">
              Select Service Type
            </label>
            <div className="grid grid-cols-3 gap-3">
              {serviceTypes.map(service => (
                <button
                  key={service.id}
                  onClick={() => setServiceType(service.id)}
                  className={`p-4 rounded-lg border-2 text-center transition-all ${
                    serviceType === service.id
                      ? 'border-primary bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <p className="font-semibold text-gray-900">{service.name}</p>
                  <p className="text-xs text-gray-600 mt-1">{service.time}</p>
                  <p className="text-xs text-primary font-semibold mt-1">{service.price}x price</p>
                </button>
              ))}
            </div>
          </div>

          {/* Items Selection */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-900 mb-3">
              Select Items
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {laundryItems.map(item => (
                <div key={item.id} className="border border-gray-200 rounded-lg p-3">
                  <div className="text-center mb-2">
                    <p className="font-semibold text-gray-900 text-sm">{item.name}</p>
                    <p className="text-xs text-gray-600">${item.price}/item</p>
                  </div>
                  
                  {items[item.id] ? (
                    <div className="flex items-center justify-between bg-blue-50 rounded p-1">
                      <button
                        onClick={() => removeItem(item.id)}
                        className="w-6 h-6 rounded bg-white border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                      >
                        <FaMinus size={10} className="text-gray-600" />
                      </button>
                      <span className="font-semibold text-sm text-gray-900">{items[item.id]}</span>
                      <button
                        onClick={() => addItem(item.id)}
                        className="w-6 h-6 rounded bg-primary text-white flex items-center justify-center hover:opacity-90"
                      >
                        <FaPlus size={10} />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => addItem(item.id)}
                      className="w-full px-2 py-1.5 bg-primary text-white rounded text-xs font-semibold hover:opacity-90 transition-opacity"
                    >
                      Add
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Pickup Time */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Preferred Pickup Time
            </label>
            <select
              value={pickupTime}
              onChange={(e) => setPickupTime(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-100"
            >
              <option value="">Select time</option>
              <option value="morning">Morning (8:00 AM - 12:00 PM)</option>
              <option value="afternoon">Afternoon (12:00 PM - 4:00 PM)</option>
              <option value="evening">Evening (4:00 PM - 8:00 PM)</option>
              <option value="anytime">Anytime</option>
            </select>
          </div>

          {/* Special Instructions */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Special Instructions (Optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Stain removal, delicate items, special care instructions..."
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        {/* Footer */}
        {hasItems && (
          <div className="border-t border-gray-200 p-6 bg-gray-50">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-gray-600">Estimated Total</p>
                <p className="text-xs text-gray-500 mt-1">
                  {Object.values(items).reduce((a, b) => a + b, 0)} items • {serviceTypes.find(s => s.id === serviceType)?.name} service
                </p>
              </div>
              <span className="text-2xl font-bold text-primary">${calculateTotal().toFixed(2)}</span>
            </div>
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                className="flex-1 px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:opacity-90 transition-opacity"
              >
                Schedule Pickup
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
