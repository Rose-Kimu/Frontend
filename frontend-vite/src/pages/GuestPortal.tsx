import { useState, useEffect } from 'react'
import { FaConciergeBell, FaUtensils, FaWifi, FaCreditCard, FaBroom, FaTshirt, FaFileInvoice, FaMoneyBillWave, FaMobileAlt, FaUniversity, FaCheckCircle } from 'react-icons/fa'
import ReceiptModal from '../components/ReceiptModal'
import RoomServiceModal from '../components/RoomServiceModal'
import HousekeepingModal from '../components/HousekeepingModal'
import LaundryModal from '../components/LaundryModal'
import ConciergeModal from '../components/ConciergeModal'
import { API } from '../context/AuthContext'

export default function GuestPortal() {
  const [activeTab, setActiveTab] = useState('overview')
  const [showReceiptModal, setShowReceiptModal] = useState(false)
  const [showRoomServiceModal, setShowRoomServiceModal] = useState(false)
  const [showHousekeepingModal, setShowHousekeepingModal] = useState(false)
  const [showLaundryModal, setShowLaundryModal] = useState(false)
  const [showConciergeModal, setShowConciergeModal] = useState(false)

  // Checkout flow: null | 'preview' | 'payment' | 'done'
  const [checkoutStep, setCheckoutStep] = useState<null | 'preview' | 'payment' | 'done'>(null)
  const [checkoutPaymentMethod, setCheckoutPaymentMethod] = useState<'cash' | 'momo' | 'bank'>('cash')
  const [checkoutMomoPhone, setCheckoutMomoPhone] = useState('')
  const [checkoutProcessing, setCheckoutProcessing] = useState(false)
  const [checkoutInvoice, setCheckoutInvoice] = useState<any>(null)

  const [booking, setBooking] = useState<any>(null)
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 4000)
  }

  const fetchData = async () => {
    try {
      const [bookingsRes, servicesRes] = await Promise.all([
        API.get('/bookings/'),
        API.get('/services/'),
      ])
      const bookingList = Array.isArray(bookingsRes.data) ? bookingsRes.data : (bookingsRes.data.results || bookingsRes.data.data || [])
      // Priority: checked_in > approved > pending > latest
      const active = bookingList.find((b: any) => b.status === 'checked_in')
        || bookingList.find((b: any) => b.status === 'approved')
        || bookingList.find((b: any) => b.status === 'pending')
        || bookingList[0]
      setBooking(active || null)

      const serviceList = Array.isArray(servicesRes.data) ? servicesRes.data : (servicesRes.data.results || servicesRes.data.data || [])
      setOrders(serviceList)
    } catch (err) {
      console.error('GuestPortal fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    fetchData()
    // Tick every minute so nights & balance recalculate dynamically
    const timer = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(timer)
  }, [])

  const guestName = booking?.guestInfo?.name || 'Guest'
  const roomNumber = booking?.roomDetails?.roomNumber || '—'
  const checkOut = booking?.checkOutDate || '—'
  const roomType = booking?.roomDetails?.roomTypeDetails?.name || '—'
  const amountPaid = parseFloat(booking?.amountPaid || '0')
  const roomCharges = parseFloat(booking?.totalAmount || '0')

  // All unpaid service requests for this booking
  const myOrders = orders.filter((o: any) => {
    if (booking?.id) return o.bookingId === booking.id || o.booking === booking.id
    if (booking?.room) return o.room === booking.room
    return false
  })
  const serviceCharges = myOrders.reduce((sum: number, o: any) => sum + parseFloat(o.cost || '0'), 0)
  const totalAmount = roomCharges + serviceCharges
  const balance = Math.max(0, totalAmount - amountPaid)

  const guestData = {
    name: guestName,
    roomNumber,
    checkIn: booking?.checkInDate || '—',
    checkOut,
    roomType,
    balance,
  }

  // Calendar-date based nights — same formula as backend.
  // Use actual check-in date if available, else scheduled.
  // Early checkout: charge actual nights. On-time/late: charge booked nights.
  // Always charge actual nights stayed — early, on-time, or late. No cap.
  // Uses `now` state so it recalculates every minute and updates when midnight passes.
  const actualNights = (() => {
    const checkInStr = booking?.actualCheckInTime || booking?.checkInDate
    if (!checkInStr) return 1
    const toDateOnly = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
    const checkInDay = toDateOnly(new Date(checkInStr))
    const todayDay = toDateOnly(now)
    const nights = Math.round((todayDay.getTime() - checkInDay.getTime()) / (1000 * 3600 * 24))
    return Math.max(1, nights)
  })()
  const pricePerNight = parseFloat(booking?.roomDetails?.roomTypeDetails?.pricePerNight || '0')
  const estimatedRoomCharges = pricePerNight * actualNights
  const estimatedTotal = estimatedRoomCharges + serviceCharges
  const estimatedBalance = Math.max(0, estimatedTotal - amountPaid)

  const handleCheckout = async () => {
    if (!booking) return
    setCheckoutProcessing(true)
    try {
      const res = await API.post(`/bookings/${booking.id}/check-out/`, {
        payment_amount: estimatedBalance,
        payment_method: checkoutPaymentMethod,
      })
      setCheckoutInvoice(res.data.invoice)
      setCheckoutStep('done')
      // Refresh so the portal shows checked-out state
      fetchData()
    } catch (err: any) {
      const msg = err.response?.data?.error || err.response?.data?.detail || 'Checkout failed. Please try again.'
      showToast(msg, 'error')
      setCheckoutStep(null)
    } finally {
      setCheckoutProcessing(false)
    }
  }

  const postService = async (payload: object) => {
    await API.post('/services/', { room: booking?.room || null, status: 'pending', ...payload })
    await fetchData()
  }

  const handleRoomServiceSubmit = async (order: any) => {
    try {
      await postService({
        service_type: 'room_service',
        details: { items: order.items?.map((i: any) => i.name || i) || [], notes: order.notes || '' },
        cost: order.total || 0,
        urgency: 'normal',
      })
      setShowRoomServiceModal(false)
      showToast('Order placed! Estimated delivery: 30-45 minutes')
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.detail || 'Order failed. Please try again.'
      showToast(msg, 'error')
    }
  }

  const handleHousekeepingSubmit = async (request: any) => {
    try {
      await postService({
        service_type: 'housekeeping',
        details: { services: request.services, notes: request.notes },
        cost: 0,
        urgency: request.urgency === 'High' ? 'urgent' : request.urgency === 'Medium' ? 'normal' : 'low',
      })
      setShowHousekeepingModal(false)
      showToast('Housekeeping request submitted!')
    } catch {
      showToast('Failed to submit housekeeping request.', 'error')
    }
  }

  const handleLaundrySubmit = async (request: any) => {
    try {
      await postService({
        service_type: 'laundry',
        details: { items: request.items, serviceType: request.serviceType, notes: request.notes },
        cost: request.total || 0,
        urgency: 'low',
      })
      setShowLaundryModal(false)
      showToast(`Laundry pickup scheduled! Total: $${request.total}`)
    } catch {
      showToast('Failed to schedule laundry.', 'error')
    }
  }

  const handleConciergeSubmit = async (request: any) => {
    try {
      await postService({
        service_type: 'concierge',
        details: { requestType: request.requestType, description: request.description },
        cost: 0,
        urgency: 'normal',
      })
      setShowConciergeModal(false)
      showToast("Request submitted to concierge! We'll respond within 30 minutes.")
    } catch {
      showToast('Failed to submit concierge request.', 'error')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">Loading your portal...</p>
      </div>
    )
  }


  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 flex items-start gap-3 px-5 py-4 rounded-xl shadow-lg border max-w-sm w-full transition-all
          ${toast.type === 'error'
            ? 'bg-red-50 border-red-200 text-red-800'
            : 'bg-green-50 border-green-200 text-green-800'}`}>
          <div className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold
            ${toast.type === 'error' ? 'bg-red-500' : 'bg-green-500'}`}>
            {toast.type === 'error' ? '✕' : '✓'}
          </div>
          <p className="text-sm font-medium">{toast.message}</p>
          <button onClick={() => setToast(null)} className="ml-auto text-gray-400 hover:text-gray-600 text-lg leading-none">&times;</button>
        </div>
      )}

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

      {/* Reservation status banner */}
      {booking?.status === 'pending' && (
        <div className="flex items-start gap-3 p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
          <div className="w-2 h-2 mt-1.5 rounded-full bg-yellow-500 flex-shrink-0" />
          <div>
            <p className="font-semibold text-yellow-800 text-sm">Reservation under review</p>
            <p className="text-xs text-yellow-700 mt-0.5">
              Expected check-in: <strong>{booking.checkInDate}</strong> &nbsp;·&nbsp;
              Expected check-out: <strong>{booking.checkOutDate}</strong>
              &nbsp;·&nbsp; Ref: <span className="font-mono">{booking.bookingReference}</span>
            </p>
          </div>
        </div>
      )}
      {booking?.status === 'approved' && (
        <div className="flex items-start gap-3 p-4 bg-green-50 border border-green-200 rounded-xl">
          <div className="w-2 h-2 mt-1.5 rounded-full bg-green-500 flex-shrink-0" />
          <div>
            <p className="font-semibold text-green-800 text-sm">Reservation approved — yet to check in</p>
            <p className="text-xs text-green-700 mt-0.5">
              Expected check-in: <strong>{booking.checkInDate}</strong> &nbsp;·&nbsp;
              Expected check-out: <strong>{booking.checkOutDate}</strong>
              &nbsp;·&nbsp; Room: <strong>{booking.roomDetails?.roomNumber || '—'}</strong>
            </p>
          </div>
        </div>
      )}
      {booking?.status === 'rejected' && (
        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
          <div className="w-2 h-2 mt-1.5 rounded-full bg-red-500 flex-shrink-0" />
          <p className="text-sm text-red-800 font-medium">Your reservation was not approved. Please contact reception for details.</p>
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
              <div className="space-y-3">
                {/* Room charges */}
                <div className="flex justify-between text-sm pb-2 border-b border-gray-100">
                  <span className="text-gray-600">Room Charges ({roomType})</span>
                  <span className="font-semibold text-gray-900">${roomCharges.toFixed(2)}</span>
                </div>

                {/* Service line items */}
                {myOrders.map((o: any) => (
                  <div key={o.id} className="flex justify-between text-sm">
                    <span className="text-gray-600 capitalize">
                      {o.serviceType?.replace('_', ' ') || o.service_type?.replace('_', ' ')}
                      <span className="ml-2 text-xs text-gray-400">#{o.requestNumber || o.request_number}</span>
                    </span>
                    <span className="font-semibold text-gray-900">${parseFloat(o.cost || '0').toFixed(2)}</span>
                  </div>
                ))}

                {myOrders.length > 0 && (
                  <div className="flex justify-between text-sm pb-2 border-b border-gray-100">
                    <span className="text-gray-600">Total Service Charges</span>
                    <span className="font-semibold text-gray-900">${serviceCharges.toFixed(2)}</span>
                  </div>
                )}

                {/* Amount paid */}
                <div className="flex justify-between text-sm pb-2 border-b border-gray-100">
                  <span className="text-gray-600">Amount Paid</span>
                  <span className="font-semibold text-green-700">-${amountPaid.toFixed(2)}</span>
                </div>

                {/* Balance due */}
                <div className="flex justify-between text-lg font-bold pt-2">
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
                Pay your balance and check out, or view your current receipt.
              </p>
              <div className="flex gap-3">
                {booking?.status === 'checked_in' ? (
                  <button
                    onClick={() => setCheckoutStep('preview')}
                    className="px-6 py-2.5 bg-primary text-white rounded-lg text-sm font-semibold hover:opacity-90"
                  >
                    Pay &amp; Check Out
                  </button>
                ) : booking?.status === 'checked_out' ? (
                  <span className="px-6 py-2.5 bg-gray-100 text-gray-500 rounded-lg text-sm font-semibold">
                    Stay Completed
                  </span>
                ) : (
                  <span className="px-6 py-2.5 bg-yellow-100 text-yellow-700 rounded-lg text-sm font-semibold">
                    Check-out available after check-in
                  </span>
                )}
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

      {/* Checkout Modal */}
      {checkoutStep && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl">

            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {checkoutStep === 'done' ? 'Check-Out Complete' : 'Pay & Check Out'}
                </h2>
                <p className="text-sm text-gray-500 mt-0.5">{guestData.name} · Room {guestData.roomNumber}</p>
              </div>
              {checkoutStep !== 'done' && (
                <button onClick={() => setCheckoutStep(null)} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
              )}
            </div>

            {/* Step: Bill Preview */}
            {checkoutStep === 'preview' && (
              <div className="p-6 space-y-5">
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-100 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Room ({roomType})</span>
                    <span className="font-semibold">{actualNights} night{actualNights !== 1 ? 's' : ''} × ${pricePerNight.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Room Charges</span>
                    <span className="font-semibold">${estimatedRoomCharges.toFixed(2)}</span>
                  </div>
                  {myOrders.map((o: any) => (
                    <div key={o.id} className="flex justify-between">
                      <span className="text-gray-600 capitalize">{(o.serviceType || o.service_type || '').replace('_', ' ')}</span>
                      <span className="font-semibold">${parseFloat(o.cost || '0').toFixed(2)}</span>
                    </div>
                  ))}
                  {serviceCharges > 0 && (
                    <div className="flex justify-between border-t border-blue-100 pt-2">
                      <span className="text-gray-600">Total Services</span>
                      <span className="font-semibold">${serviceCharges.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-blue-200 pt-2">
                    <span className="text-gray-600">Amount Already Paid</span>
                    <span className="font-semibold text-green-700">-${amountPaid.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold border-t border-blue-200 pt-2">
                    <span>Balance Due</span>
                    <span className="text-primary">${estimatedBalance.toFixed(2)}</span>
                  </div>
                </div>
                <p className="text-xs text-gray-500">* Final amount is calculated at checkout based on actual nights stayed.</p>
                <div className="flex gap-3">
                  <button onClick={() => setCheckoutStep(null)}
                    className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50">
                    Cancel
                  </button>
                  <button onClick={() => setCheckoutStep('payment')}
                    className="flex-1 px-4 py-2.5 bg-primary text-white rounded-lg text-sm font-semibold hover:opacity-90">
                    Proceed to Payment →
                  </button>
                </div>
              </div>
            )}

            {/* Step: Payment Method */}
            {checkoutStep === 'payment' && (
              <div className="p-6 space-y-5">
                <div className="bg-gray-50 rounded-lg p-4 border text-sm flex justify-between">
                  <span className="text-gray-600">Balance Due</span>
                  <span className="text-xl font-bold text-primary">${estimatedBalance.toFixed(2)}</span>
                </div>

                <div>
                  <p className="text-sm font-semibold text-gray-900 mb-3">Select Payment Method</p>
                  <div className="grid grid-cols-3 gap-3">
                    {([
                      { key: 'cash', label: 'Cash', icon: FaMoneyBillWave, color: 'text-green-600 bg-green-100' },
                      { key: 'momo', label: 'MTN MoMo', icon: FaMobileAlt, color: 'text-yellow-600 bg-yellow-100' },
                      { key: 'bank', label: 'Bank Transfer', icon: FaUniversity, color: 'text-blue-600 bg-blue-100' },
                    ] as const).map(({ key, label, icon: Icon, color }) => (
                      <button key={key} onClick={() => setCheckoutPaymentMethod(key)}
                        className={`p-4 rounded-lg border-2 text-center transition-all
                          ${checkoutPaymentMethod === key ? 'border-primary bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}>
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center mx-auto mb-2 ${checkoutPaymentMethod === key ? 'bg-primary text-white' : color}`}>
                          <Icon size={20} />
                        </div>
                        <p className="text-xs font-semibold text-gray-900">{label}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {checkoutPaymentMethod === 'momo' && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-1">MTN Phone Number</label>
                    <input type="tel" placeholder="e.g. +250 788 000 000"
                      value={checkoutMomoPhone} onChange={e => setCheckoutMomoPhone(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-primary" />
                  </div>
                )}

                <div className="flex gap-3">
                  <button onClick={() => setCheckoutStep('preview')}
                    className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50">
                    ← Back
                  </button>
                  <button onClick={handleCheckout} disabled={checkoutProcessing}
                    className="flex-1 px-4 py-2.5 bg-primary text-white rounded-lg text-sm font-semibold hover:opacity-90 disabled:opacity-50">
                    {checkoutProcessing ? 'Processing...' : `Confirm & Check Out`}
                  </button>
                </div>
              </div>
            )}

            {/* Step: Done / Invoice */}
            {checkoutStep === 'done' && checkoutInvoice && (
              <div className="p-6 space-y-5">
                <div className="text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <FaCheckCircle className="text-green-500 text-3xl" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">Thank you for staying!</h3>
                  <p className="text-sm text-gray-500 mt-1">Your room has been released. We hope to see you again.</p>
                </div>

                <div className="bg-gray-50 rounded-lg border p-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Nights Stayed</span>
                    <span className="font-semibold">{checkoutInvoice.nightsStayed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Room Charges</span>
                    <span className="font-semibold">${checkoutInvoice.roomCharges}</span>
                  </div>
                  {checkoutInvoice.serviceCharges > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Service Charges</span>
                      <span className="font-semibold">${checkoutInvoice.serviceCharges}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Amount</span>
                    <span className="font-semibold">${checkoutInvoice.totalAmount}</span>
                  </div>
                  <div className="flex justify-between text-green-700">
                    <span>Total Paid</span>
                    <span className="font-semibold">-${checkoutInvoice.advancePaid}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold border-t pt-2">
                    <span>Balance Due</span>
                    <span className={checkoutInvoice.balanceDue > 0 ? 'text-red-600' : 'text-green-600'}>
                      ${checkoutInvoice.balanceDue}
                    </span>
                  </div>
                </div>

                <button onClick={() => setCheckoutStep(null)}
                  className="w-full px-4 py-2.5 bg-primary text-white rounded-lg text-sm font-semibold hover:opacity-90">
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}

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
