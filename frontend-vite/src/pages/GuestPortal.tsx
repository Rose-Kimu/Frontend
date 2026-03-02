import { useState } from 'react'
import { FaBed, FaConciergeBell, FaUtensils, FaWifi, FaCreditCard, FaBroom, FaTshirt, FaFileInvoice } from 'react-icons/fa'
import PaymentModal, { PaymentData } from '../components/PaymentModal'
import ReceiptModal from '../components/ReceiptModal'
import RoomServiceModal from '../components/RoomServiceModal'
import HousekeepingModal from '../components/HousekeepingModal'
import LaundryModal from '../components/LaundryModal'
import ConciergeModal from '../components/ConciergeModal'

export default function GuestPortal() {
  const [activeTab, setActiveTab] = useState('overview')
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [showReceiptModal, setShowReceiptModal] = useState(false)
  const [showRoomServiceModal, setShowRoomServiceModal] = useState(false)
  const [showHousekeepingModal, setShowHousekeepingModal] = useState(false)
  const [showLaundryModal, setShowLaundryModal] = useState(false)
  const [showConciergeModal, setShowConciergeModal] = useState(false)

  // Mock guest data
  const guestData = {
    name: 'John Doe',
    roomNumber: '305',
    checkIn: '2026-03-01',
    checkOut: '2026-03-05',
    roomType: 'Deluxe Suite',
    balance: 450,
  }

  const services = [
    { id: '1', name: 'Room Service', icon: FaUtensils, description: 'Order food and beverages', color: 'bg-orange-100 text-orange-600' },
    { id: '2', name: 'Housekeeping', icon: FaBroom, description: 'Request cleaning service', color: 'bg-green-100 text-green-600' },
    { id: '3', name: 'Concierge', icon: FaConciergeBell, description: 'Get assistance', color: 'bg-purple-100 text-purple-600' },
    { id: '4', name: 'WiFi', icon: FaWifi, description: 'Network: HotelGuest, Pass: welcome2026', color: 'bg-blue-100 text-blue-600' },
  ]

  const myOrders = [
    { id: '1', service: 'Room Service', item: 'Breakfast - Continental', amount: 25, status: 'Delivered', date: '2026-03-02 08:30 AM' },
    { id: '2', service: 'Laundry', item: '5 items - Express', amount: 15, status: 'In Progress', date: '2026-03-02 10:00 AM' },
  ]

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
            <p className="text-3xl font-bold">${guestData.balance}</p>
          </div>
        </div>
      </div>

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
                  {services.map((service) => {
                    const Icon = service.icon
                    return (
                      <div key={service.id} className="rounded-lg border border-gray-200 p-6 hover:shadow-md transition-all cursor-pointer group">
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
                      <span className="font-semibold text-gray-900">Ext. 0 or +1-555-0100</span>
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
                <div className="rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center flex-shrink-0">
                      <FaUtensils size={24} />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900 mb-2">Room Service</h3>
                      <p className="text-sm text-gray-600 mb-4">Order food and beverages to your room</p>
                      <button 
                        onClick={() => setShowRoomServiceModal(true)}
                        className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity"
                      >
                        Order Now
                      </button>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-lg bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0">
                      <FaBroom size={24} />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900 mb-2">Housekeeping</h3>
                      <p className="text-sm text-gray-600 mb-4">Request room cleaning or fresh towels</p>
                      <button 
                        onClick={() => setShowHousekeepingModal(true)}
                        className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity"
                      >
                        Request Service
                      </button>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
                      <FaTshirt size={24} />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900 mb-2">Laundry Service</h3>
                      <p className="text-sm text-gray-600 mb-4">Send your clothes for cleaning</p>
                      <button 
                        onClick={() => setShowLaundryModal(true)}
                        className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity"
                      >
                        Schedule Pickup
                      </button>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center flex-shrink-0">
                      <FaConciergeBell size={24} />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900 mb-2">Concierge</h3>
                      <p className="text-sm text-gray-600 mb-4">Get recommendations and assistance</p>
                      <button 
                        onClick={() => setShowConciergeModal(true)}
                        className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity"
                      >
                        Contact Concierge
                      </button>
                    </div>
                  </div>
                </div>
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
                      <th className="px-6 py-3 text-left font-semibold text-gray-600 uppercase tracking-wider text-xs">Service</th>
                      <th className="px-6 py-3 text-left font-semibold text-gray-600 uppercase tracking-wider text-xs">Item/Description</th>
                      <th className="px-6 py-3 text-left font-semibold text-gray-600 uppercase tracking-wider text-xs">Amount</th>
                      <th className="px-6 py-3 text-left font-semibold text-gray-600 uppercase tracking-wider text-xs">Status</th>
                      <th className="px-6 py-3 text-left font-semibold text-gray-600 uppercase tracking-wider text-xs">Date & Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {myOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-gray-900 font-semibold">{order.service}</td>
                        <td className="px-6 py-4 text-gray-600">{order.item}</td>
                        <td className="px-6 py-4 text-gray-900 font-semibold">${order.amount}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            order.status === 'Delivered' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                          }`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-600">{order.date}</td>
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
                    <span className="text-gray-600">Room Charges (4 nights × $100)</span>
                    <span className="font-semibold text-gray-900">$400</span>
                  </div>
                  <div className="flex justify-between text-sm pb-3 border-b border-gray-100">
                    <span className="text-gray-600">Room Service</span>
                    <span className="font-semibold text-gray-900">$25</span>
                  </div>
                  <div className="flex justify-between text-sm pb-3 border-b border-gray-100">
                    <span className="text-gray-600">Laundry Service</span>
                    <span className="font-semibold text-gray-900">$15</span>
                  </div>
                  <div className="flex justify-between text-sm pb-3 border-b border-gray-100">
                    <span className="text-gray-600">Tax (10%)</span>
                    <span className="font-semibold text-gray-900">$44</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold pt-3">
                    <span className="text-gray-900">Total Balance</span>
                    <span className="text-primary text-2xl">${guestData.balance}</span>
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
                    className="px-6 py-2.5 bg-primary text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity"
                  >
                    Pay Now
                  </button>
                  <button 
                    onClick={() => setShowReceiptModal(true)}
                    className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-semibold hover:bg-white transition-colors flex items-center gap-2"
                  >
                    <FaFileInvoice />
                    View Receipt
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        amount={guestData.balance}
        guestName={guestData.name}
        bookingId={`ROOM-${guestData.roomNumber}`}
        onPaymentComplete={(paymentData: PaymentData) => {
          console.log('Payment completed:', paymentData)
          alert(`Payment successful via ${paymentData.method.toUpperCase()}!\nAmount: $${paymentData.amount}`)
          setShowPaymentModal(false)
        }}
      />

      {/* Receipt Modal */}
      <ReceiptModal
        isOpen={showReceiptModal}
        onClose={() => setShowReceiptModal(false)}
        guestData={guestData}
      />

      {/* Service Modals */}
      <RoomServiceModal
        isOpen={showRoomServiceModal}
        onClose={() => setShowRoomServiceModal(false)}
        roomNumber={guestData.roomNumber}
        onSubmit={(order) => {
          console.log('Room service order:', order)
          alert(`Order placed successfully!\nTotal: $${order.total}\nEstimated delivery: 30-45 minutes`)
          setShowRoomServiceModal(false)
        }}
      />

      <HousekeepingModal
        isOpen={showHousekeepingModal}
        onClose={() => setShowHousekeepingModal(false)}
        roomNumber={guestData.roomNumber}
        onSubmit={(request) => {
          console.log('Housekeeping request:', request)
          alert(`Housekeeping request submitted!\nServices: ${request.services.length} items\nUrgency: ${request.urgency}`)
          setShowHousekeepingModal(false)
        }}
      />

      <LaundryModal
        isOpen={showLaundryModal}
        onClose={() => setShowLaundryModal(false)}
        roomNumber={guestData.roomNumber}
        onSubmit={(request) => {
          console.log('Laundry request:', request)
          alert(`Laundry pickup scheduled!\nTotal: $${request.total}\nService: ${request.serviceType}`)
          setShowLaundryModal(false)
        }}
      />

      <ConciergeModal
        isOpen={showConciergeModal}
        onClose={() => setShowConciergeModal(false)}
        roomNumber={guestData.roomNumber}
        onSubmit={(request) => {
          console.log('Concierge request:', request)
          alert(`Request submitted to concierge!\nType: ${request.requestType}\nWe'll respond within 30 minutes.`)
          setShowConciergeModal(false)
        }}
      />
    </div>
  )
}
