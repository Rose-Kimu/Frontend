import { useState } from 'react'
import { FaTimes, FaMoneyBillWave, FaMobileAlt, FaUniversity, FaCheckCircle } from 'react-icons/fa'

interface PaymentModalProps {
  isOpen: boolean
  onClose: () => void
  amount: number
  guestName: string
  bookingId: string
  onPaymentComplete: (paymentData: PaymentData) => void
}

export interface PaymentData {
  method: 'cash' | 'momo' | 'bank'
  amount: number
  reference?: string
  phoneNumber?: string
  bankName?: string
  accountNumber?: string
  transactionId?: string
}

export default function PaymentModal({ isOpen, onClose, amount, guestName, bookingId, onPaymentComplete }: PaymentModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'momo' | 'bank' | null>(null)
  const [momoPhone, setMomoPhone] = useState('')
  const [bankName, setBankName] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const [transactionId, setTransactionId] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [paymentSuccess, setPaymentSuccess] = useState(false)

  if (!isOpen) return null

  const handlePayment = () => {
    setIsProcessing(true)

    // Simulate payment processing
    setTimeout(() => {
      const paymentData: PaymentData = {
        method: paymentMethod!,
        amount,
        transactionId: `TXN-${Date.now()}`
      }

      if (paymentMethod === 'momo') {
        paymentData.phoneNumber = momoPhone
      } else if (paymentMethod === 'bank') {
        paymentData.bankName = bankName
        paymentData.accountNumber = accountNumber
        paymentData.reference = transactionId
      }

      setIsProcessing(false)
      setPaymentSuccess(true)

      setTimeout(() => {
        onPaymentComplete(paymentData)
        handleClose()
      }, 2000)
    }, 2000)
  }

  const handleClose = () => {
    setPaymentMethod(null)
    setMomoPhone('')
    setBankName('')
    setAccountNumber('')
    setTransactionId('')
    setPaymentSuccess(false)
    setIsProcessing(false)
    onClose()
  }

  const isFormValid = () => {
    if (!paymentMethod) return false
    if (paymentMethod === 'momo' && !momoPhone) return false
    if (paymentMethod === 'bank' && (!bankName || !accountNumber)) return false
    return true
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Process Payment</h2>
            <p className="text-sm text-gray-600 mt-1">
              {guestName} • {bookingId}
            </p>
          </div>
          <button
            onClick={handleClose}
            className="w-10 h-10 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors"
          >
            <FaTimes className="text-gray-600" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {paymentSuccess ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaCheckCircle className="text-green-600 text-4xl" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Payment Successful!</h3>
              <p className="text-gray-600">Transaction completed successfully</p>
            </div>
          ) : (
            <>
              {/* Amount Display */}
              <div className="bg-blue-50 rounded-lg p-6 mb-6 border border-blue-200">
                <p className="text-sm text-gray-600 mb-1">Amount to Pay</p>
                <p className="text-4xl font-bold text-primary">${amount.toFixed(2)}</p>
              </div>

              {/* Payment Method Selection */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-900 mb-3">
                  Select Payment Method
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Cash */}
                  <button
                    onClick={() => setPaymentMethod('cash')}
                    className={`p-6 rounded-lg border-2 transition-all ${
                      paymentMethod === 'cash'
                        ? 'border-primary bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-3 ${
                      paymentMethod === 'cash' ? 'bg-primary text-white' : 'bg-green-100 text-green-600'
                    }`}>
                      <FaMoneyBillWave size={24} />
                    </div>
                    <p className="font-bold text-gray-900">Cash</p>
                    <p className="text-xs text-gray-600 mt-1">Pay with cash</p>
                  </button>

                  {/* MTN MoMo */}
                  <button
                    onClick={() => setPaymentMethod('momo')}
                    className={`p-6 rounded-lg border-2 transition-all ${
                      paymentMethod === 'momo'
                        ? 'border-primary bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-3 ${
                      paymentMethod === 'momo' ? 'bg-primary text-white' : 'bg-yellow-100 text-yellow-600'
                    }`}>
                      <FaMobileAlt size={24} />
                    </div>
                    <p className="font-bold text-gray-900">MTN MoMo</p>
                    <p className="text-xs text-gray-600 mt-1">Mobile Money</p>
                  </button>

                  {/* Bank Transfer */}
                  <button
                    onClick={() => setPaymentMethod('bank')}
                    className={`p-6 rounded-lg border-2 transition-all ${
                      paymentMethod === 'bank'
                        ? 'border-primary bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-3 ${
                      paymentMethod === 'bank' ? 'bg-primary text-white' : 'bg-blue-100 text-blue-600'
                    }`}>
                      <FaUniversity size={24} />
                    </div>
                    <p className="font-bold text-gray-900">Bank Transfer</p>
                    <p className="text-xs text-gray-600 mt-1">Wire transfer</p>
                  </button>
                </div>
              </div>

              {/* Payment Details Forms */}
              {paymentMethod === 'cash' && (
                <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0">
                      <FaMoneyBillWave size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 mb-2">Cash Payment</h4>
                      <p className="text-sm text-gray-600 mb-3">
                        Collect ${amount.toFixed(2)} in cash from the guest and click confirm below.
                      </p>
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                        <p className="text-xs text-yellow-800">
                          <strong>Note:</strong> Ensure you count the cash and provide a receipt to the guest.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'momo' && (
                <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-yellow-100 text-yellow-600 flex items-center justify-center flex-shrink-0">
                      <FaMobileAlt size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 mb-1">MTN Mobile Money</h4>
                      <p className="text-sm text-gray-600">
                        Enter the guest's MTN MoMo number to send payment request
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-2">
                        MTN Phone Number
                      </label>
                      <input
                        type="tel"
                        placeholder="e.g., 256772123456"
                        value={momoPhone}
                        onChange={(e) => setMomoPhone(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-100"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Include country code (e.g., 256 for Uganda)
                      </p>
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <p className="text-xs text-blue-800">
                        <strong>How it works:</strong> Guest will receive a prompt on their phone to enter their MoMo PIN and authorize the payment.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'bank' && (
                <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
                      <FaUniversity size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 mb-1">Bank Transfer</h4>
                      <p className="text-sm text-gray-600">
                        Enter bank transfer details for verification
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-2">
                        Bank Name
                      </label>
                      <select
                        value={bankName}
                        onChange={(e) => setBankName(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-100"
                      >
                        <option value="">Select Bank</option>
                        <option value="Stanbic Bank">Stanbic Bank</option>
                        <option value="Centenary Bank">Centenary Bank</option>
                        <option value="DFCU Bank">DFCU Bank</option>
                        <option value="Equity Bank">Equity Bank</option>
                        <option value="Standard Chartered">Standard Chartered</option>
                        <option value="Absa Bank">Absa Bank</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-2">
                        Account Number / Reference
                      </label>
                      <input
                        type="text"
                        placeholder="Enter account number"
                        value={accountNumber}
                        onChange={(e) => setAccountNumber(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-100"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-2">
                        Transaction ID (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="Enter transaction reference"
                        value={transactionId}
                        onChange={(e) => setTransactionId(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-100"
                      />
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        {!paymentSuccess && (
          <div className="flex gap-3 p-6 border-t border-gray-200">
            <button
              onClick={handleClose}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handlePayment}
              disabled={!isFormValid() || isProcessing}
              className="flex-1 px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessing ? 'Processing...' : `Confirm Payment - $${amount.toFixed(2)}`}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
