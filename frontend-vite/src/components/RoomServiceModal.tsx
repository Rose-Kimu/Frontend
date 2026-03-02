import { useState } from 'react'
import { FaTimes, FaUtensils, FaPlus, FaMinus } from 'react-icons/fa'

interface RoomServiceModalProps {
  isOpen: boolean
  onClose: () => void
  roomNumber: string
  onSubmit: (order: any) => void
}

interface MenuItem {
  id: string
  name: string
  category: string
  price: number
  description: string
}

export default function RoomServiceModal({ isOpen, onClose, roomNumber, onSubmit }: RoomServiceModalProps) {
  const [selectedItems, setSelectedItems] = useState<{ [key: string]: number }>({})
  const [specialInstructions, setSpecialInstructions] = useState('')

  if (!isOpen) return null

  const menuItems: MenuItem[] = [
    { id: '1', name: 'Continental Breakfast', category: 'Breakfast', price: 25, description: 'Toast, eggs, coffee, juice' },
    { id: '2', name: 'American Breakfast', category: 'Breakfast', price: 30, description: 'Pancakes, bacon, eggs, coffee' },
    { id: '3', name: 'Club Sandwich', category: 'Lunch', price: 18, description: 'Triple-decker with fries' },
    { id: '4', name: 'Caesar Salad', category: 'Lunch', price: 15, description: 'Fresh romaine, parmesan, croutons' },
    { id: '5', name: 'Grilled Salmon', category: 'Dinner', price: 35, description: 'With vegetables and rice' },
    { id: '6', name: 'Beef Steak', category: 'Dinner', price: 40, description: 'Premium cut with sides' },
    { id: '7', name: 'Pasta Carbonara', category: 'Dinner', price: 22, description: 'Creamy Italian pasta' },
    { id: '8', name: 'Fresh Juice', category: 'Beverages', price: 8, description: 'Orange, apple, or mango' },
    { id: '9', name: 'Coffee/Tea', category: 'Beverages', price: 5, description: 'Hot or iced' },
    { id: '10', name: 'Soft Drinks', category: 'Beverages', price: 4, description: 'Assorted sodas' },
  ]

  const categories = ['Breakfast', 'Lunch', 'Dinner', 'Beverages']

  const addItem = (itemId: string) => {
    setSelectedItems(prev => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) + 1
    }))
  }

  const removeItem = (itemId: string) => {
    setSelectedItems(prev => {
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
    return Object.entries(selectedItems).reduce((total, [itemId, quantity]) => {
      const item = menuItems.find(m => m.id === itemId)
      return total + (item?.price || 0) * quantity
    }, 0)
  }

  const handleSubmit = () => {
    const orderItems = Object.entries(selectedItems).map(([itemId, quantity]) => {
      const item = menuItems.find(m => m.id === itemId)
      return {
        ...item,
        quantity
      }
    })

    onSubmit({
      items: orderItems,
      specialInstructions,
      total: calculateTotal(),
      roomNumber
    })

    setSelectedItems({})
    setSpecialInstructions('')
    onClose()
  }

  const hasItems = Object.keys(selectedItems).length > 0

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
              <FaUtensils size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Room Service</h2>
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
          {/* Menu by Category */}
          {categories.map(category => {
            const categoryItems = menuItems.filter(item => item.category === category)
            return (
              <div key={category} className="mb-6">
                <h3 className="text-lg font-bold text-gray-900 mb-3">{category}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {categoryItems.map(item => (
                    <div key={item.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900">{item.name}</h4>
                          <p className="text-xs text-gray-600 mt-1">{item.description}</p>
                        </div>
                        <span className="text-lg font-bold text-primary ml-3">${item.price}</span>
                      </div>
                      
                      {selectedItems[item.id] ? (
                        <div className="flex items-center justify-between mt-3 bg-blue-50 rounded-lg p-2">
                          <button
                            onClick={() => removeItem(item.id)}
                            className="w-8 h-8 rounded bg-white border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                          >
                            <FaMinus size={12} className="text-gray-600" />
                          </button>
                          <span className="font-semibold text-gray-900">{selectedItems[item.id]}</span>
                          <button
                            onClick={() => addItem(item.id)}
                            className="w-8 h-8 rounded bg-primary text-white flex items-center justify-center hover:opacity-90"
                          >
                            <FaPlus size={12} />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => addItem(item.id)}
                          className="w-full mt-3 px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity"
                        >
                          Add to Order
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )
          })}

          {/* Special Instructions */}
          <div className="mt-6">
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Special Instructions (Optional)
            </label>
            <textarea
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              placeholder="Any allergies, preferences, or special requests..."
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        {/* Footer */}
        {hasItems && (
          <div className="border-t border-gray-200 p-6 bg-gray-50 sticky bottom-0">
            <div className="flex items-center justify-between mb-4">
              <span className="text-lg font-bold text-gray-900">Total</span>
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
                Place Order
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
