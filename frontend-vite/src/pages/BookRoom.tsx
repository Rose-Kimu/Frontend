import { useState, useEffect } from 'react'
import { FaBed, FaWifi, FaTv, FaCoffee, FaSnowflake, FaCheck, FaSearch } from 'react-icons/fa'
import axios from 'axios'
import { API } from '../context/AuthContext'
import { useAuth } from '../context/AuthContext'

// Unauthenticated axios instance for public endpoints (rooms listing)
const PUBLIC = axios.create({ baseURL: 'http://127.0.0.1:8000/api' })

interface Room {
  id: string
  roomNumber: string
  status: string
  isActive: boolean
  floor: string
  roomTypeDetails: {
    id: string
    name: string
    description: string
    pricePerNight: string
    capacity: number
    amenities: string[]
  } | null
}

const amenityIcons: Record<string, any> = {
  WiFi: FaWifi, TV: FaTv, 'Coffee Maker': FaCoffee, AC: FaSnowflake,
}

export default function BookRoom() {
  const { user, isAuthenticated } = useAuth()
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState(1)
  const [roomTypeFilter, setRoomTypeFilter] = useState('all')

  // Booking modal state
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)
  const [showModal, setShowModal] = useState(false)

  // Guest details collected in the booking modal
  const [guestName, setGuestName] = useState('')
  const [guestPhone, setGuestPhone] = useState('')
  const [guestEmail, setGuestEmail] = useState('')
  const [guestFirstName, setGuestFirstName] = useState('')
  const [guestLastName, setGuestLastName] = useState('')
  const [guestIdType, setGuestIdType] = useState('passport')
  const [guestIdNumber, setGuestIdNumber] = useState('')

  const [step, setStep] = useState<'details' | 'confirm' | 'done'>('details')
  const [submitting, setSubmitting] = useState(false)
  const [confirmed, setConfirmed] = useState<any>(null)

  useEffect(() => {
    // Rooms are public — no token needed
    PUBLIC.get('/rooms/').then(res => {
      const data = Array.isArray(res.data) ? res.data : (res.data.results || res.data.data || [])
      setRooms(data)
    }).catch(console.error).finally(() => setLoading(false))

    // Pre-fill if already logged in
    if (user) {
      setGuestName(user.name || '')
      setGuestEmail(user.email || '')
    }
  }, [])

  const roomTypes = [...new Set(rooms.map(r => r.roomTypeDetails?.name).filter(Boolean))] as string[]

  const filteredRooms = rooms.filter(r => {
    if (r.status !== 'available') return false
    if (!r.isActive) return false
    if (roomTypeFilter !== 'all' && r.roomTypeDetails?.name !== roomTypeFilter) return false
    if (r.roomTypeDetails && r.roomTypeDetails.capacity < guests) return false
    return true
  })

  const calculateNights = () => {
    if (!checkIn || !checkOut) return 0
    const diff = new Date(checkOut).getTime() - new Date(checkIn).getTime()
    return Math.max(1, Math.ceil(diff / (1000 * 3600 * 24)))
  }

  const calculateTotal = () => {
    if (!selectedRoom?.roomTypeDetails) return 0
    return parseFloat(selectedRoom.roomTypeDetails.pricePerNight) * calculateNights()
  }

  const handleBookRoom = (room: Room) => {
    if (!checkIn || !checkOut) { alert('Please select check-in and check-out dates first.'); return }
    setSelectedRoom(room)
    setStep('details')
    setShowModal(true)
  }

  const handleDetailsNext = () => {
    if (!isAuthenticated) {
      if (!guestFirstName.trim()) { alert('Please enter your first name.'); return }
      if (!guestLastName.trim()) { alert('Please enter your last name.'); return }
      if (!guestEmail.trim()) { alert('Please enter your email.'); return }
      if (!guestIdNumber.trim()) { alert('Please enter your ID / passport number.'); return }
    }
    if (!guestPhone.trim()) { alert('Please enter your phone number.'); return }
    setStep('confirm')
  }

  const handleConfirmBooking = async () => {
    if (!selectedRoom) return
    setSubmitting(true)
    try {
      let authToken: string | null = null
      let finalName = guestName
      let finalEmail = guestEmail

      if (!isAuthenticated) {
        // Step 1: Register the guest to get a token
        const regRes = await PUBLIC.post('/auth/register/', {
          first_name: guestFirstName,
          last_name: guestLastName,
          email: guestEmail,
          phone_number: guestPhone,
          identification_type: guestIdType,
          identification_number: guestIdNumber,
        })
        authToken = regRes.data.token
        finalName = `${guestFirstName} ${guestLastName}`
        finalEmail = guestEmail
      }

      // Step 2: Create the booking (use existing auth or newly acquired token)
      const bookingApi = isAuthenticated
        ? API
        : axios.create({
            baseURL: 'http://127.0.0.1:8000/api',
            headers: { Authorization: `Bearer ${authToken}` },
          })

      const bookingRes = await bookingApi.post('/bookings/', {
        room: selectedRoom.id,
        check_in_date: checkIn,
        check_out_date: checkOut,
        guests_count: guests,
        guest_info: {
          name: finalName,
          phone: guestPhone,
          email: finalEmail,
        },
        total_amount: calculateTotal(),
        currency: 'USD',
      })

      setConfirmed({ ...bookingRes.data, guestEmail: finalEmail })
      setStep('done')
      setRooms(prev => prev.map(r => r.id === selectedRoom.id ? { ...r, status: 'reserved' } : r))
    } catch (err: any) {
      const msg = err.response?.data?.email?.[0]
        || err.response?.data?.nonFieldErrors?.[0]
        || err.response?.data?.detail
        || err.response?.data?.message
        || 'Booking failed. Please try again.'
      alert(`Error: ${msg}`)
    } finally {
      setSubmitting(false)
    }
  }

  const closeModal = () => {
    setShowModal(false)
    setSelectedRoom(null)
    setStep('details')
    setGuestName(''); setGuestPhone(''); setGuestEmail('')
    setGuestFirstName(''); setGuestLastName('')
    setGuestIdType('passport'); setGuestIdNumber('')
    setConfirmed(null)
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Browse & Book Rooms</h1>
          <p className="text-gray-600">Find your perfect room — no account needed to browse</p>
        </div>

        {/* Search / Filter */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">Check-in</label>
              <input type="date" value={checkIn} onChange={e => setCheckIn(e.target.value)}
                min={new Date().toISOString().slice(0,10)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm outline-none focus:border-primary" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">Check-out</label>
              <input type="date" value={checkOut} onChange={e => setCheckOut(e.target.value)}
                min={checkIn || new Date().toISOString().slice(0,10)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm outline-none focus:border-primary" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">Guests</label>
              <select value={guests} onChange={e => setGuests(Number(e.target.value))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm outline-none focus:border-primary">
                {[1,2,3,4].map(n => <option key={n} value={n}>{n} Guest{n>1?'s':''}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">Room Type</label>
              <select value={roomTypeFilter} onChange={e => setRoomTypeFilter(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm outline-none focus:border-primary">
                <option value="all">All Types</option>
                {roomTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="flex items-end">
              <button className="w-full px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:opacity-90 flex items-center justify-center gap-2">
                <FaSearch /> Search
              </button>
            </div>
          </div>
        </div>

        {/* Results */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">
              {loading ? 'Loading rooms...' : `Available Rooms (${filteredRooms.length})`}
            </h2>
            {checkIn && checkOut && (
              <p className="text-sm text-gray-600">
                {calculateNights()} night{calculateNights() !== 1 ? 's' : ''}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRooms.map((room) => (
              <div key={room.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow">
                <div className="h-48 bg-gradient-to-br from-blue-400 to-blue-600 relative">
                  <div className="absolute top-3 right-3">
                    <span className="px-3 py-1 bg-green-500 text-white text-xs font-semibold rounded-full">Available</span>
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <FaBed className="text-white text-6xl opacity-20" />
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{room.roomTypeDetails?.name || 'Room'}</h3>
                      <p className="text-sm text-gray-600">Room {room.roomNumber}{room.floor ? ` · Floor ${room.floor}` : ''}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-primary">${room.roomTypeDetails?.pricePerNight || '—'}</p>
                      <p className="text-xs text-gray-600">per night</p>
                    </div>
                  </div>

                  {room.roomTypeDetails?.description && (
                    <p className="text-sm text-gray-600 mb-3">{room.roomTypeDetails.description}</p>
                  )}

                  {room.roomTypeDetails?.amenities && room.roomTypeDetails.amenities.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {room.roomTypeDetails.amenities.slice(0, 4).map((a, i) => {
                        const Icon = amenityIcons[a] || FaCheck
                        return (
                          <div key={i} className="flex items-center gap-1 px-2 py-1 bg-gray-100 rounded text-xs text-gray-700">
                            <Icon size={11} /><span>{a}</span>
                          </div>
                        )
                      })}
                      {room.roomTypeDetails.amenities.length > 4 && (
                        <div className="px-2 py-1 bg-gray-100 rounded text-xs text-gray-700">
                          +{room.roomTypeDetails.amenities.length - 4} more
                        </div>
                      )}
                    </div>
                  )}

                  {room.roomTypeDetails?.capacity && (
                    <p className="text-sm text-gray-600 mb-4">👥 Up to {room.roomTypeDetails.capacity} guests</p>
                  )}

                  <button
                    onClick={() => handleBookRoom(room)}
                    className="w-full px-4 py-3 bg-primary text-white rounded-lg font-semibold hover:opacity-90 transition-opacity"
                  >
                    {checkIn && checkOut
                      ? `Book — $${(parseFloat(room.roomTypeDetails?.pricePerNight || '0') * calculateNights()).toFixed(0)} total`
                      : 'Select Dates & Book'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {!loading && filteredRooms.length === 0 && (
            <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
              <FaBed className="mx-auto text-gray-300 text-5xl mb-4" />
              <p className="text-gray-600 font-medium mb-1">No rooms available for your selection</p>
              <p className="text-sm text-gray-500">Try adjusting your dates, guest count, or room type</p>
            </div>
          )}
        </div>
      </div>

      {/* Booking Modal */}
      {showModal && selectedRoom && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl">

            {/* Header */}
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {step === 'done' ? 'Booking Confirmed!' : 'Complete Your Booking'}
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  {selectedRoom.roomTypeDetails?.name} · Room {selectedRoom.roomNumber}
                </p>
              </div>
              {step !== 'done' && (
                <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
              )}
            </div>

            {/* Step: Guest Details */}
            {step === 'details' && (
              <div className="p-6 space-y-4">
                {/* Booking summary */}
                <div className="bg-blue-50 rounded-lg p-4 text-sm space-y-1">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Check-in</span>
                    <span className="font-semibold">{checkIn}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Check-out</span>
                    <span className="font-semibold">{checkOut}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Nights</span>
                    <span className="font-semibold">{calculateNights()}</span>
                  </div>
                  <div className="flex justify-between font-bold text-base border-t border-blue-100 pt-2 mt-2">
                    <span>Total</span>
                    <span className="text-primary">${calculateTotal().toFixed(2)}</span>
                  </div>
                </div>

                <h3 className="font-semibold text-gray-900">Your Details</h3>

                {!isAuthenticated && (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                        <input value={guestFirstName} onChange={e => setGuestFirstName(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-primary"
                          placeholder="John" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
                        <input value={guestLastName} onChange={e => setGuestLastName(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-primary"
                          placeholder="Doe" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">ID Type *</label>
                        <select value={guestIdType} onChange={e => setGuestIdType(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-primary">
                          <option value="passport">Passport</option>
                          <option value="id_card">ID Card</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">ID Number *</label>
                        <input value={guestIdNumber} onChange={e => setGuestIdNumber(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-primary"
                          placeholder="e.g. AB123456" />
                      </div>
                    </div>
                  </>
                )}

                {isAuthenticated ? (
                  <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-700">
                    Booking as: <strong>{user?.name}</strong> ({user?.email})
                  </div>
                ) : (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
                    <input type="email" value={guestEmail} onChange={e => setGuestEmail(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-primary"
                      placeholder="your@email.com" />
                    <p className="text-xs text-gray-500 mt-1">
                      We'll send your login credentials to this email so you can manage your booking.
                    </p>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
                  <input type="tel" value={guestPhone} onChange={e => setGuestPhone(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-primary"
                    placeholder="+250 788 000 000" />
                </div>

                <div className="flex gap-3 pt-2">
                  <button onClick={closeModal}
                    className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50">
                    Cancel
                  </button>
                  <button onClick={handleDetailsNext}
                    className="flex-1 px-4 py-2.5 bg-primary text-white rounded-lg text-sm font-semibold hover:opacity-90">
                    Review Booking →
                  </button>
                </div>
              </div>
            )}

            {/* Step: Confirm */}
            {step === 'confirm' && (
              <div className="p-6 space-y-4">
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Guest</span>
                    <span className="font-semibold">{isAuthenticated ? user?.name : `${guestFirstName} ${guestLastName}`}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Email</span>
                    <span className="font-semibold">{isAuthenticated ? user?.email : guestEmail}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Phone</span>
                    <span className="font-semibold">{guestPhone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Room</span>
                    <span className="font-semibold">{selectedRoom.roomTypeDetails?.name} — Room {selectedRoom.roomNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Check-in / Check-out</span>
                    <span className="font-semibold">{checkIn} → {checkOut}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Nights</span>
                    <span className="font-semibold">{calculateNights()}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold border-t border-gray-200 pt-3">
                    <span>Total Amount</span>
                    <span className="text-primary">${calculateTotal().toFixed(2)}</span>
                  </div>
                  <p className="text-xs text-gray-500">Payment will be collected at check-in.</p>
                </div>

                <div className="flex gap-3 pt-2">
                  <button onClick={() => setStep('details')}
                    className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50">
                    ← Back
                  </button>
                  <button onClick={handleConfirmBooking} disabled={submitting}
                    className="flex-1 px-4 py-2.5 bg-primary text-white rounded-lg text-sm font-semibold hover:opacity-90 disabled:opacity-50">
                    {submitting ? 'Confirming...' : 'Confirm Booking'}
                  </button>
                </div>
              </div>
            )}

            {/* Step: Done */}
            {step === 'done' && confirmed && (
              <div className="p-6 text-center space-y-4">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                  <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">You're all set!</h3>
                  <p className="text-sm text-gray-600">
                    Booking reference: <strong className="text-primary">{confirmed.bookingReference}</strong>
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    Room <strong>{confirmed.roomDetails?.roomNumber}</strong> · {checkIn} → {checkOut}
                  </p>
                  {!isAuthenticated && (
                    <div className="mt-4 p-3 bg-blue-50 rounded-lg text-sm text-blue-800">
                      We've created an account for you. Check <strong>{confirmed.guestEmail}</strong> for your login credentials.
                    </div>
                  )}
                  <p className="text-xs text-gray-500 mt-3">Payment is due at check-in.</p>
                </div>
                <button onClick={closeModal}
                  className="w-full px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:opacity-90">
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
