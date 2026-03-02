import { useState } from 'react'
import { FaPrint, FaFileDownload, FaCreditCard, FaPlus, FaExchangeAlt, FaFlag, FaClock } from 'react-icons/fa'
import Button from '../components/Button'
import PaymentModal, { PaymentData } from '../components/PaymentModal'

interface ChargeItem {
  id: number
  date: string
  category: string
  categoryColor: string
  description: string
  amount: number
}

interface AuditEntry {
  id: number
  action: string
  timestamp: string
  processedBy: string
  details: string
  amount?: string
}

export default function GuestFolio() {
  const [showAddCharge, setShowAddCharge] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)

  const guestInfo = {
    name: 'Alex Sterling',
    room: '402',
    checkIn: 'May 18, 2024',
    bookingId: '#KTG-882190',
    status: 'Unpaid Balance',
    avatar: 'AS'
  }

  const charges: ChargeItem[] = [
    {
      id: 1,
      date: '2024-05-18',
      category: 'Room Revenue',
      categoryColor: 'bg-blue-100 text-blue-700',
      description: 'Deluxe King - Night 1',
      amount: 285.00
    },
    {
      id: 2,
      date: '2024-05-18',
      category: 'F&B',
      categoryColor: 'bg-orange-100 text-orange-700',
      description: 'In-Room Dining: Order #229',
      amount: 42.50
    },
    {
      id: 3,
      date: '2024-05-19',
      category: 'Wellness',
      categoryColor: 'bg-green-100 text-green-700',
      description: 'Deep Tissue Massage (60min)',
      amount: 120.00
    },
    {
      id: 4,
      date: '2024-05-19',
      category: 'F&B',
      categoryColor: 'bg-orange-100 text-orange-700',
      description: 'Lobby Bar: Evening Service',
      amount: 28.00
    },
    {
      id: 5,
      date: '2024-05-20',
      category: 'Room Revenue',
      categoryColor: 'bg-blue-100 text-blue-700',
      description: 'Deluxe King - Night 2',
      amount: 285.00
    },
    {
      id: 6,
      date: '2024-05-20',
      category: 'Misc',
      categoryColor: 'bg-gray-100 text-gray-700',
      description: 'Laundry Service: Express',
      amount: 15.00
    }
  ]

  const auditTrail: AuditEntry[] = [
    {
      id: 1,
      action: 'Room Charge Auto-Posted',
      timestamp: 'May 20, 2024 • 11:00 AM',
      processedBy: 'System Scheduler',
      details: '',
      amount: '+$285.00'
    },
    {
      id: 2,
      action: 'In-Room Dining: Order #229',
      timestamp: 'May 18, 2024 • 08:45 PM',
      processedBy: 'Marc [F&B Dept]',
      details: '',
      amount: '+$42.50'
    },
    {
      id: 3,
      action: 'Guest Check-in Folio Initialized',
      timestamp: 'May 18, 2024 • 03:12 PM',
      processedBy: 'Sarah Jenkins',
      details: ''
    },
    {
      id: 4,
      action: 'Pre-authorization Verified',
      timestamp: 'May 18, 2024 • 03:10 PM',
      processedBy: 'Front Desk Terminal 2',
      details: '$1,500.00 Held'
    }
  ]

  const subtotal = charges.reduce((sum, charge) => sum + charge.amount, 0)
  const tax = subtotal * 0.12
  const serviceCharge = 25.00
  const balanceDue = subtotal + tax + serviceCharge

  const handlePrintFolio = () => {
    window.print()
  }

  const handleExportPDF = () => {
    alert('Exporting folio as PDF...')
  }

  const handleProcessPayment = () => {
    setShowPaymentModal(true)
  }

  const handlePaymentComplete = (paymentData: PaymentData) => {
    console.log('Payment completed:', paymentData)
    alert(`Payment successful via ${paymentData.method.toUpperCase()}!\nAmount: $${paymentData.amount}\nTransaction ID: ${paymentData.transactionId}`)
    setShowPaymentModal(false)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded flex items-center justify-center">
                <span className="text-white text-sm font-bold">K</span>
              </div>
              <span className="text-lg font-bold text-text-primary">KeyToGo</span>
            </div>
            <div className="flex items-center gap-2 ml-8">
              <span className="text-sm text-text-secondary">🏨 Grand Plaza Towers</span>
            </div>
            <div className="flex items-center gap-2 ml-8">
              <span className="text-sm text-text-secondary">👤 FRONT DESK MANAGER</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="relative">
              <span className="text-xl">🔔</span>
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-white text-xs flex items-center justify-center">1</span>
            </button>
            <div className="flex items-center gap-2">
              <div>
                <p className="text-sm font-semibold text-text-primary text-right">Sarah Jenkins</p>
                <p className="text-xs text-text-secondary text-right">Property Manager</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gray-300"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Header */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gray-300 overflow-hidden">
                <img src="/api/placeholder/64/64" alt="Guest" className="w-full h-full object-cover" />
              </div>
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h1 className="text-2xl font-bold text-text-primary">Folio: {guestInfo.name}</h1>
                  <span className="px-3 py-1 bg-yellow-100 text-yellow-700 text-xs font-semibold rounded">
                    {guestInfo.status}
                  </span>
                </div>
                <p className="text-sm text-text-secondary">
                  Room {guestInfo.room} • Check-in: {guestInfo.checkIn} • Booking ID: {guestInfo.bookingId}
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handlePrintFolio}
                className="px-4 py-2 text-sm font-semibold text-text-primary border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
              >
                <FaPrint />
                Print Folio
              </button>
              <button
                onClick={handleExportPDF}
                className="px-4 py-2 text-sm font-semibold text-text-primary border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
              >
                <FaFileDownload />
                Export PDF
              </button>
              <button
                onClick={handleProcessPayment}
                className="px-6 py-2 text-sm font-semibold bg-primary text-white rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
              >
                <FaCreditCard />
                Process Payment
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Itemized Charges & Audit Trail */}
          <div className="lg:col-span-2 space-y-6">
            {/* Itemized Charges */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-lg font-bold text-text-primary mb-1">Itemized Charges</h2>
                  <p className="text-sm text-gray-500">Consolidated ledger for stay period</p>
                </div>
                <button
                  onClick={() => setShowAddCharge(!showAddCharge)}
                  className="w-8 h-8 rounded border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
                >
                  <FaPlus className="text-gray-600" size={14} />
                </button>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left text-xs font-semibold text-gray-600 pb-3 pr-4">Date</th>
                      <th className="text-left text-xs font-semibold text-gray-600 pb-3 pr-4">Category</th>
                      <th className="text-left text-xs font-semibold text-gray-600 pb-3 pr-4">Description</th>
                      <th className="text-right text-xs font-semibold text-gray-600 pb-3">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {charges.map((charge) => (
                      <tr key={charge.id} className="border-b border-gray-100">
                        <td className="py-4 pr-4 text-sm text-gray-700">{charge.date}</td>
                        <td className="py-4 pr-4">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${charge.categoryColor}`}>
                            {charge.category}
                          </span>
                        </td>
                        <td className="py-4 pr-4 text-sm text-gray-900">{charge.description}</td>
                        <td className="py-4 text-sm font-semibold text-gray-900 text-right">
                          ${charge.amount.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 text-right text-sm text-gray-500">
                Total Items: {charges.length}
              </div>
            </div>

            {/* Audit Trail */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center gap-2 mb-6">
                <FaClock className="text-blue-500" size={18} />
                <h2 className="text-lg font-bold text-text-primary">Audit Trail</h2>
              </div>

              <div className="space-y-5">
                {auditTrail.map((entry) => (
                  <div key={entry.id} className="flex gap-4">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center bg-white">
                      <FaClock className="text-gray-400" size={14} />
                    </div>
                    <div className="flex-1 pt-1">
                      <div className="flex items-start justify-between mb-1">
                        <h3 className="text-sm font-semibold text-gray-900">{entry.action}</h3>
                        {entry.amount && (
                          <span className="text-sm font-semibold text-gray-900">{entry.amount}</span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500">
                        {entry.timestamp} • Processed by {entry.processedBy}
                      </p>
                      {entry.details && (
                        <p className="text-sm text-gray-700 mt-2">{entry.details}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Payment Summary & Actions */}
          <div className="space-y-6">
            {/* Payment Summary */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-bold text-text-primary mb-6">Payment Summary</h2>
              
              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-semibold text-gray-900">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tax (12%)</span>
                  <span className="font-semibold text-gray-900">${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Service Charge</span>
                  <span className="font-semibold text-gray-900">${serviceCharge.toFixed(2)}</span>
                </div>
                
                <div className="border-t border-gray-200 pt-4 mt-4">
                  <div className="flex justify-between items-center">
                    <span className="text-base font-bold text-primary">Balance Due</span>
                    <span className="text-2xl font-bold text-primary">${balanceDue.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-blue-50 rounded-lg border border-blue-200 p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                  <span className="text-white text-xs font-bold">i</span>
                </div>
                <h3 className="text-sm font-bold text-gray-900">Quick Actions</h3>
              </div>

              <div className="space-y-3">
                <button className="w-full flex items-center gap-3 px-4 py-3 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
                  <FaPlus className="text-gray-600" size={14} />
                  <span className="text-sm font-medium text-gray-900">Add Manual Charge</span>
                </button>

                <button className="w-full flex items-center gap-3 px-4 py-3 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
                  <FaExchangeAlt className="text-gray-600" size={14} />
                  <span className="text-sm font-medium text-gray-900">Transfer Folio Items</span>
                </button>

                <button className="w-full flex items-center gap-3 px-4 py-3 bg-white border border-red-200 rounded-lg hover:bg-red-50 transition-colors text-left">
                  <FaFlag className="text-red-500" size={14} />
                  <span className="text-sm font-medium text-red-600">Flag Disputed Charge</span>
                </button>
              </div>

              <div className="mt-6 p-4 bg-white rounded-lg border border-blue-200">
                <p className="text-xs text-gray-600 leading-relaxed">
                  <span className="font-semibold text-gray-900">Pro Tip:</span> All billing cycles close at 11:59 PM. Charges posted after midnight will appear on the following day's statement. Ensure all mini-bar tabs are reconciled before guest check-out.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        amount={balanceDue}
        guestName={guestInfo.name}
        bookingId={guestInfo.bookingId}
        onPaymentComplete={handlePaymentComplete}
      />
    </div>
  )
}
