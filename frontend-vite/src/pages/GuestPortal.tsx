import { useState, useEffect } from 'react'
import { FaConciergeBell, FaUtensils, FaWifi, FaCreditCard, FaBroom, FaTshirt, FaFileInvoice } from 'react-icons/fa'
import PaymentModal, { PaymentData } from '../components/PaymentModal'
import ReceiptModal from '../components/ReceiptModal'
import RoomServiceModal from '../components/RoomServiceModal'
import HousekeepingModal from '../components/HousekeepingModal'
import LaundryModal from '../components/LaundryModal'
import ConciergeModal from '../components/ConciergeModal'
import { API } from '../context/AuthContext'

export default function GuestPortal() {
  const [activeTab, setActiveTab] = useState('overview')
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [showReceiptModal, setShowReceiptModal] = useState(false)
  const [showRoomServiceModal, setShowRoomServiceModal] = useState(false)
  const [showHousekeepingModal, setShowHousekeepingModal] = useState(false)
  const [showLaundryModal, setShowLaundryModal] = useState(false)
  const [showConciergeModal, setShowConciergeModal] = useState(false)

  const [booking, setBooking] = useState<any>(null)
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bookingsRes, servicesRes] = await Promise.all([
          API.get('/bookings/'),
          API.get('/services/'),
        ])
        const bookingList = Array.isArray(bookingsRes.data) ? bookingsRes.data : (bookingsRes.data.results || bookingsRes.data.data || [])
        // Find the guest's active check-in
        const active = bookingList.find((b: any) => b.status === 'checked_in') || bookingList.find((b: any) => b.status === 'confirmed') || bookingList[0]
        setBooking(active || null)

        const serviceList = Array.isArray(servicesRes.data) ? servicesRes.data : (servicesRes.data.results || servicesRes.data.data || [])
        setOrders(serviceList)
      } catch (err) {
        console.error('GuestPortal fetch error:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const guestName = booking?.guestInfo?.name || 'Guest'
  const roomNumber = booking?.roomDetails?.roomNumber || '—'
  const checkOut = booking?.checkOutDate || '—'
  const roomType = booking?.roomDetails?.roomTypeDetails?.name || '—'
  const amountPaid = parseFloat(booking?.amountPaid || '0')
  const totalAmount = parseFloat(booking?.totalAmount || '0')
  const balance = Math.max(0, totalAmount - amountPaid)

  const guestData = {
    name: guestName,
    roomNumber,
    checkIn: booking?.checkInDate || '—',
    checkOut,
    roomType,
    balance,
  }

  const handleRoomServiceSubmit = async (order: any) => {
    try {
      await API.post('/guest/room-service/', {
        roomNumber,
        items: order.items?.map((i: any) => i.name || i) || [],
        specialInstructions: order.notes || '',
      })
      alert(`Order placed! Estimated delivery: 30-45 minutes`)
      setShowRoomServiceModal(false)
      // Reload orders
      API.get('/services/').then(res => {
        const data = Array.isArray(res.data) ? res.data : (res.data.results || res.data.data || [])
        setOrders(data)
      })
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Order failed. Please try again.'
      alert(`Error: ${msg}`)
    }
  }

  const handleHousekeepingSubmit = async (request: any) => {
    try {
      await API.post('/services/', {
        room: booking?.room || null,
        service_type: 'cleaning',
        details: { services: request.services, notes: request.notes, urgency: request.urgency },
        cost: 0,
        status: 'pending',
        urgency: request.urgency === 'High' ? 'high' : request.urgency === 'Medium' ? 'medium' : 'low',
      })
      alert('Housekeeping request submitted!')
      setShowHousekeepingModal(false)
    } catch {
      alert('Failed to submit housekeeping request.')
    }
  }

  const handleLaundrySubmit = async (request: any) => {
    try {
      await API.post('/services/', {
        room: booking?.room || null,
        service_type: 'laundry',
        details: { items: request.items, serviceType: request.serviceType, notes: request.notes },
        cost: request.total || 0,
        status: 'pending',
        urgency: 'low',
      })
      alert(`Laundry pickup scheduled! Total: $${request.total}`)
      setShowLaundryModal(false)
    } catch {
      alert('Failed to schedule laundry.')
    }
  }

  const handleConciergeSubmit = async (request: any) => {
    try {
      await API.post('/services/', {
        room: booking?.room || null,
        service_type: 'concierge',
        details: { requestType: request.requestType, description: request.description },
        cost: 0,
        status: 'pending',
        urgency: 'medium',
      })
      alert("Request submitted to concierge! We'll respond within 30 minutes.")
      setShowConciergeModal(false)
    } catch {
      alert('Failed to submit concierge request.')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">Loading your portal...</p>
      </div>
    )
  }

  const myOrders = orders.filter((o: any) => {
    if (booking?.room) return o.room === booking.room
    return true
  })

  return (
    <div className="space-y-6">
      {/* Welcome Card */}
      <div className="bg-gradient-to-r from-primary to-blue-600 rounded-lg p-8 text-white shadow-lg">
        <h1 className="text-3xl font-bold mb-6">Welcome, {guestData.name}!</h1>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <p className="text-sm opacity-90 mb-1">Room Number</p>
            <p className="text-3xl font-bold">{guestData.roomNumber}</p>
          </div>
          <div>
            <p className="text-sm opacity-90 mb-1">Room Type</p>
            <p className="text-lg font-semibold">{guestData.roomType}</p>
          </div>
          <div>
            <p className="text-sm opacity-90 mb-1">Check-out</p>
            <p className="text-lg font-semibold">{guestData.checkOut}</p>
          </div>
          <div>
            <p className="text-sm opacity-90 mb-1">Current Balance</p>
            <p className="text-3xl font-bold">${guestData.balance.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {!booking && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-yellow-800 text-sm">No active booking found. Please contact the front desk.</p>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white rounded-t-lg border border-gray-200 border-b-0">
        <div className="flex gap-1 px-6 pt-4">
          {['overview', 'services', 'orders', 'billing'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 text-sm font-semibold capitalize rounded-t-lg transition-colors ${
                activeTab === tab
                  ? 'bg-white text-primary border-t-2 border-primary'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-b-lg border border-gray-200 p-6">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { id: '1', name: 'Room Service', icon: FaUtensils, description: 'Order food and beverages', color: 'bg-orange-100 text-orange-600', action: () => setShowRoomServiceModal(true) },
                  { id: '2', name: 'Housekeeping', icon: FaBroom, description: 'Request cleaning service', color: 'bg-green-100 text-green-600', action: () => setShowHousekeepingModal(true) },
                  { id: '3', name: 'Concierge', icon: FaConciergeBell, description: 'Get assistance', color: 'bg-purple-100 text-purple-600', action: () => setShowConciergeModal(true) },
                  { id: '4', name: 'WiFi', icon: FaWifi, description: 'Network: HotelGuest, Pass: welcome2026', color: 'bg-blue-100 text-blue-600', action: () => {} },
                ].map((service) => {
                  const Icon = service.icon
                  return (
                    <div key={service.id} onClick={service.action}
                      className="rounded-lg border border-gray-200 p-6 hover:shadow-md transition-all cursor-pointer group">
                      <div className={`w-12 h-12 rounded-lg ${service.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                        <Icon size={24} />
                      </div>
                      <h3 className="font-bold text-gray-900 mb-2">{service.name}</h3>
                      <p className="text-sm text-gray-600">{service.description}</p>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="rounded-lg border border-gray-200 p-6 bg-blue-50">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Hotel Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Check-in Time:</span>
                    <span className="font-semibold text-gray-900">3:00 PM</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Check-out Time:</span>
                    <span className="font-semibold text-gray-900">11:00 AM</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Front Desk:</span>
                    <span className="font-semibold text-gray-900">Ext. 0</span>
                  </div>
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Room Service:</span>
                    <span className="font-semibold text-gray-900">Ext. 1 (24/7)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Housekeeping:</span>
                    <span className="font-semibold text-gray-900">Ext. 2</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Concierge:</span>
                    <span className="font-semibold text-gray-900">Ext. 3</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'services' && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Request Services</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { icon: FaUtensils, title: 'Room Service', desc: 'Order food and beverages to your room', color: 'bg-orange-100 text-orange-600', label: 'Order Now', action: () => setShowRoomServiceModal(true) },
                { icon: FaBroom, title: 'Housekeeping', desc: 'Request room cleaning or fresh towels', color: 'bg-green-100 text-green-600', label: 'Request Service', action: () => setShowHousekeepingModal(true) },
                { icon: FaTshirt, title: 'Laundry Service', desc: 'Send your clothes for cleaning', color: 'bg-blue-100 text-blue-600', label: 'Schedule Pickup', action: () => setShowLaundryModal(true) },
                { icon: FaConciergeBell, title: 'Concierge', desc: 'Get recommendations and assistance', color: 'bg-purple-100 text-purple-600', label: 'Contact Concierge', action: () => setShowConciergeModal(true) },
              ].map((s, i) => {
                const Icon = s.icon
                return (
                  <div key={i} className="rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-4">
                      <div className={`w-12 h-12 rounded-lg ${s.color} flex items-center justify-center flex-shrink-0`}>
                        <Icon size={24} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-900 mb-2">{s.title}</h3>
                        <p className="text-sm text-gray-600 mb-4">{s.desc}</p>
                        <button onClick={s.action}
                          className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold hover:opacity-90">
                          {s.label}
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">My Orders & Requests</h2>
            <div className="rounded-lg border border-gray-200 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left font-semibold text-gray-600 text-xs uppercase tracking-wider">Request #</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-600 text-xs uppercase tracking-wider">Service</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-600 text-xs uppercase tracking-wider">Amount</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-600 text-xs uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-600 text-xs uppercase tracking-wider">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {myOrders.length === 0 && (
                    <tr><td colSpan={5} className="text-center py-8 text-gray-500">No orders yet.</td></tr>
                  )}
                  {myOrders.map((order: any) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-xs font-semibold text-primary">{order.requestNumber}</td>
                      <td className="px-6 py-4 text-gray-900 font-semibold capitalize">{order.serviceType?.replace('_', ' ')}</td>
                      <td className="px-6 py-4 text-gray-900 font-semibold">${parseFloat(order.cost || '0').toFixed(2)}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          order.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                        }`}>
                          {order.status === 'completed' ? 'Completed' : 'In Progress'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{order.createdAt?.slice(0, 10)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'billing' && (
          <div className="space-y-6">
            <div className="rounded-lg border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Current Charges</h2>
              <div className="space-y-4">
                <div className="flex justify-between text-sm pb-3 border-b border-gray-100">
                  <span className="text-gray-600">Room Charges</span>
                  <span className="font-semibold text-gray-900">${totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm pb-3 border-b border-gray-100">
                  <span className="text-gray-600">Amount Paid</span>
                  <span className="font-semibold text-green-700">-${amountPaid.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold pt-3">
                  <span className="text-gray-900">Outstanding Balance</span>
                  <span className="text-primary text-2xl">${balance.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-gray-200 p-6 bg-blue-50">
              <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                <FaCreditCard className="text-primary" />
                Payment Options
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                You can settle your bill at check-out or make an advance payment now.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowPaymentModal(true)}
                  className="px-6 py-2.5 bg-primary text-white rounded-lg text-sm font-semibold hover:opacity-90"
                >
                  Pay Now
                </button>
                <button
                  onClick={() => setShowReceiptModal(true)}
                  className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-semibold hover:bg-white flex items-center gap-2"
                >
                  <FaFileInvoice />
                  View Receipt
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        amount={balance}
        guestName={guestData.name}
        bookingId={booking?.id || ''}
        onPaymentComplete={(paymentData: PaymentData) => {
          console.log('Payment completed:', paymentData)
          alert(`Payment successful via ${paymentData.method.toUpperCase()}!\nAmount: $${paymentData.amount}`)
          setShowPaymentModal(false)
        }}
      />

      <ReceiptModal
        isOpen={showReceiptModal}
        onClose={() => setShowReceiptModal(false)}
        guestData={guestData}
      />

      <RoomServiceModal
        isOpen={showRoomServiceModal}
        onClose={() => setShowRoomServiceModal(false)}
        roomNumber={guestData.roomNumber}
        onSubmit={handleRoomServiceSubmit}
      />

      <HousekeepingModal
        isOpen={showHousekeepingModal}
        onClose={() => setShowHousekeepingModal(false)}
        roomNumber={guestData.roomNumber}
        onSubmit={handleHousekeepingSubmit}
      />

      <LaundryModal
        isOpen={showLaundryModal}
        onClose={() => setShowLaundryModal(false)}
        roomNumber={guestData.roomNumber}
        onSubmit={handleLaundrySubmit}
      />

      <ConciergeModal
        isOpen={showConciergeModal}
        onClose={() => setShowConciergeModal(false)}
        roomNumber={guestData.roomNumber}
        onSubmit={handleConciergeSubmit}
      />
    </div>
  )
}
