import { useState } from 'react'
import { FaBed, FaWifi, FaTv, FaCoffee, FaSnowflake, FaCheck, FaSearch } from 'react-icons/fa'

interface Room {
  id: string
  number: string
  type: string
  price: number
  capacity: number
  amenities: string[]
  status: 'Available' | 'Occupied' | 'Maintenance'
  image: string
  description: string
}

export default function BookRoom() {
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState(1)
  const [roomType, setRoomType] = useState('all')
  const [showBookingForm, setShowBookingForm] = useState(false)
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)

  const rooms: Room[] = [
    {
      id: '1',
      number: '101',
      type: 'Deluxe King',
      price: 150,
      capacity: 2,
      amenities: ['WiFi', 'TV', 'Mini Bar', 'AC', 'Coffee Maker'],
      status: 'Available',
      image: 'deluxe',
      description: 'Spacious room with king-size bed and city view'
    },
    {
      id: '2',
      number: '102',
      type: 'Ocean View Suite',
      price: 250,
      capacity: 3,
      amenities: ['WiFi', 'TV', 'Mini Bar', 'AC', 'Coffee Maker', 'Balcony', 'Jacuzzi'],
      status: 'Available',
      image: 'suite',
      description: 'Luxury suite with stunning ocean views'
    },
    {
      id: '3',
      number: '201',
      type: 'Family Cabin',
      price: 200,
      capacity: 4,
      amenities: ['WiFi', 'TV', 'Mini Bar', 'AC', 'Coffee Maker', 'Kitchen'],
      status: 'Available',
      image: 'cabin',
      description: 'Perfect for families with separate living area'
    },
    {
      id: '4',
      number: '202',
      type: 'Standard Double',
      price: 100,
      capacity: 2,
      amenities: ['WiFi', 'TV', 'AC'],
      status: 'Available',
      image: 'standard',
      description: 'Comfortable room with two double beds'
    },
    {
      id: '5',
      number: '301',
      type: 'Presidential Suite',
      price: 500,
      capacity: 4,
      amenities: ['WiFi', 'TV', 'Mini Bar', 'AC', 'Coffee Maker', 'Balcony', 'Jacuzzi', 'Butler Service'],
      status: 'Available',
      image: 'presidential',
      description: 'Ultimate luxury with panoramic views'
    },
    {
      id: '6',
      number: '302',
      type: 'Deluxe King',
      price: 150,
      capacity: 2,
      amenities: ['WiFi', 'TV', 'Mini Bar', 'AC', 'Coffee Maker'],
      status: 'Occupied',
      image: 'deluxe',
      description: 'Spacious room with king-size bed and city view'
    },
  ]

  const amenityIcons: { [key: string]: any } = {
    'WiFi': FaWifi,
    'TV': FaTv,
    'Coffee Maker': FaCoffee,
    'AC': FaSnowflake,
  }

  const filteredRooms = rooms.filter(room => {
    if (roomType !== 'all' && room.type !== roomType) return false
    if (room.status !== 'Available') return false
    if (guests > room.capacity) return false
    return true
  })

  const handleBookRoom = (room: Room) => {
    setSelectedRoom(room)
    setShowBookingForm(true)
  }

  const handleConfirmBooking = () => {
    alert(`Booking confirmed!\nRoom: ${selectedRoom?.number} - ${selectedRoom?.type}\nCheck-in: ${checkIn}\nCheck-out: ${checkOut}\nGuests: ${guests}`)
    setShowBookingForm(false)
    setSelectedRoom(null)
  }

  const calculateNights = () => {
    if (!checkIn || !checkOut) return 0
    const start = new Date(checkIn)
    const end = new Date(checkOut)
    const diff = end.getTime() - start.getTime()
    return Math.ceil(diff / (1000 * 3600 * 24))
  }

  const calculateTotal = () => {
    if (!selectedRoom) return 0
    return selectedRoom.price * calculateNights()
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Book a Room</h1>
          <p className="text-gray-600">Find and book your perfect stay</p>
        </div>

        {/* Search Form */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">Check-in</label>
              <input
                type="date"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">Check-out</label>
              <input
                type="date"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">Guests</label>
              <select
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-100"
              >
                <option value={1}>1 Guest</option>
                <option value={2}>2 Guests</option>
                <option value={3}>3 Guests</option>
                <option value={4}>4+ Guests</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">Room Type</label>
              <select
                value={roomType}
                onChange={(e) => setRoomType(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-100"
              >
                <option value="all">All Types</option>
                <option value="Standard Double">Standard Double</option>
                <option value="Deluxe King">Deluxe King</option>
                <option value="Ocean View Suite">Ocean View Suite</option>
                <option value="Family Cabin">Family Cabin</option>
                <option value="Presidential Suite">Presidential Suite</option>
              </select>
            </div>
            <div className="flex items-end">
              <button className="w-full px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
                <FaSearch />
                Search
              </button>
            </div>
          </div>
        </div>

        {/* Results */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">
              Available Rooms ({filteredRooms.length})
            </h2>
            <p className="text-sm text-gray-600">
              {checkIn && checkOut && `${calculateNights()} night${calculateNights() > 1 ? 's' : ''}`}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRooms.map((room) => (
              <div key={room.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow">
                {/* Image */}
                <div className="h-48 bg-gradient-to-br from-blue-400 to-blue-600 relative">
                  <div className="absolute top-3 right-3">
                    <span className="px-3 py-1 bg-green-500 text-white text-xs font-semibold rounded-full">
                      Available
                    </span>
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <FaBed className="text-white text-6xl opacity-20" />
                  </div>
                </div>

                {/* Content */}
                <div className="p-5">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{room.type}</h3>
                      <p className="text-sm text-gray-600">Room {room.number}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-primary">${room.price}</p>
                      <p className="text-xs text-gray-600">per night</p>
                    </div>
                  </div>

                  <p className="text-sm text-gray-600 mb-4">{room.description}</p>

                  {/* Amenities */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {room.amenities.slice(0, 4).map((amenity, idx) => {
                      const Icon = amenityIcons[amenity] || FaCheck
                      return (
                        <div key={idx} className="flex items-center gap-1 px-2 py-1 bg-gray-100 rounded text-xs text-gray-700">
                          <Icon size={12} />
                          <span>{amenity}</span>
                        </div>
                      )
                    })}
                    {room.amenities.length > 4 && (
                      <div className="px-2 py-1 bg-gray-100 rounded text-xs text-gray-700">
                        +{room.amenities.length - 4} more
                      </div>
                    )}
                  </div>

                  {/* Capacity */}
                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                    <span>👥 Up to {room.capacity} guests</span>
                  </div>

                  {/* Book Button */}
                  <button
                    onClick={() => handleBookRoom(room)}
                    disabled={!checkIn || !checkOut}
                    className="w-full px-4 py-3 bg-primary text-white rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {checkIn && checkOut ? 'Book Now' : 'Select Dates First'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {filteredRooms.length === 0 && (
            <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
              <p className="text-gray-600 mb-2">No rooms available matching your criteria</p>
              <p className="text-sm text-gray-500">Try adjusting your search filters</p>
            </div>
          )}
        </div>
      </div>

      {/* Booking Modal */}
      {showBookingForm && selectedRoom && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">Confirm Booking</h2>
            </div>

            <div className="p-6 space-y-6">
              {/* Room Details */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-bold text-gray-900 mb-2">{selectedRoom.type}</h3>
                <p className="text-sm text-gray-600 mb-3">{selectedRoom.description}</p>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-gray-600">Room Number:</span>
                    <span className="font-semibold text-gray-900 ml-2">{selectedRoom.number}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Capacity:</span>
                    <span className="font-semibold text-gray-900 ml-2">{selectedRoom.capacity} guests</span>
                  </div>
                </div>
              </div>

              {/* Booking Details */}
              <div>
                <h3 className="font-bold text-gray-900 mb-3">Booking Details</h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Check-in:</span>
                    <span className="font-semibold text-gray-900">{checkIn}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Check-out:</span>
                    <span className="font-semibold text-gray-900">{checkOut}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Number of nights:</span>
                    <span className="font-semibold text-gray-900">{calculateNights()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Guests:</span>
                    <span className="font-semibold text-gray-900">{guests}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Price per night:</span>
                    <span className="font-semibold text-gray-900">${selectedRoom.price}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold border-t border-gray-200 pt-3">
                    <span className="text-gray-900">Total Amount:</span>
                    <span className="text-primary">${calculateTotal()}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3 p-6 border-t border-gray-200">
              <button
                onClick={() => setShowBookingForm(false)}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmBooking}
                className="flex-1 px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:opacity-90 transition-opacity"
              >
                Confirm Booking
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
