import { useRef } from 'react'
import { FaTimes, FaDownload, FaPrint } from 'react-icons/fa'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

interface ReceiptModalProps {
  isOpen: boolean
  onClose: () => void
  guestData: {
    name: string
    roomNumber: string
    checkIn: string
    checkOut: string
    roomType: string
    balance: number
  }
}

export default function ReceiptModal({ isOpen, onClose, guestData }: ReceiptModalProps) {
  const receiptRef = useRef<HTMLDivElement>(null)

  if (!isOpen) return null

  const charges = [
    { description: 'Room Charges (4 nights × $100)', amount: 400 },
    { description: 'Room Service', amount: 25 },
    { description: 'Laundry Service', amount: 15 },
  ]

  const subtotal = charges.reduce((sum, charge) => sum + charge.amount, 0)
  const tax = subtotal * 0.1
  const total = subtotal + tax

  const handleDownloadPDF = async () => {
    if (!receiptRef.current) return

    try {
      const canvas = await html2canvas(receiptRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      })

      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF('p', 'mm', 'a4')

      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = pdf.internal.pageSize.getHeight()
      const imgWidth = canvas.width
      const imgHeight = canvas.height
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight)
      const imgX = (pdfWidth - imgWidth * ratio) / 2
      const imgY = 10

      pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio)
      pdf.save(`Receipt_${guestData.roomNumber}_${Date.now()}.pdf`)
    } catch (error) {
      console.error('Error generating PDF:', error)
      alert('Failed to generate PDF. Please try again.')
    }
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Receipt</h2>
          <div className="flex gap-2">
            <button
              onClick={handleDownloadPDF}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Download PDF"
            >
              <FaDownload className="text-gray-600" />
            </button>
            <button
              onClick={handlePrint}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Print"
            >
              <FaPrint className="text-gray-600" />
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <FaTimes className="text-gray-600" />
            </button>
          </div>
        </div>

        {/* Receipt Content */}
        <div ref={receiptRef} className="p-8 bg-white">
          {/* Hotel Header */}
          <div className="text-center mb-8 pb-6 border-b-2 border-gray-200">
            <div className="flex items-center justify-center gap-2 mb-2">
              <div className="w-10 h-10 bg-primary rounded flex items-center justify-center">
                <span className="text-white text-lg font-bold">K</span>
              </div>
              <h1 className="text-3xl font-bold text-gray-900">KeyToGo Hotels</h1>
            </div>
            <p className="text-sm text-gray-600">Grand Plaza Towers</p>
            <p className="text-sm text-gray-600">123 Main Street, Kampala, Uganda</p>
            <p className="text-sm text-gray-600">Tel: +256-123-456-789 | Email: info@keytogo.com</p>
          </div>

          {/* Receipt Info */}
          <div className="mb-6">
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Receipt No.</p>
                <p className="text-sm font-semibold text-gray-900">RCP-{Date.now().toString().slice(-8)}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Date</p>
                <p className="text-sm font-semibold text-gray-900">{new Date().toLocaleDateString()}</p>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
              <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Guest Information</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-gray-600">Name</p>
                  <p className="text-sm font-semibold text-gray-900">{guestData.name}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">Room Number</p>
                  <p className="text-sm font-semibold text-gray-900">{guestData.roomNumber}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">Room Type</p>
                  <p className="text-sm font-semibold text-gray-900">{guestData.roomType}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">Check-in</p>
                  <p className="text-sm font-semibold text-gray-900">{guestData.checkIn}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Charges Table */}
          <div className="mb-6">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-300">
                  <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wide py-3">Description</th>
                  <th className="text-right text-xs font-semibold text-gray-600 uppercase tracking-wide py-3">Amount</th>
                </tr>
              </thead>
              <tbody>
                {charges.map((charge, idx) => (
                  <tr key={idx} className="border-b border-gray-200">
                    <td className="py-3 text-sm text-gray-700">{charge.description}</td>
                    <td className="py-3 text-sm text-gray-900 font-semibold text-right">${charge.amount.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="space-y-2 mb-8">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Subtotal</span>
              <span className="font-semibold text-gray-900">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Tax (10%)</span>
              <span className="font-semibold text-gray-900">${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold pt-3 border-t-2 border-gray-300">
              <span className="text-gray-900">Total Amount</span>
              <span className="text-primary">${total.toFixed(2)}</span>
            </div>
          </div>

          {/* Payment Status */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-900">Payment Status</p>
                <p className="text-xs text-gray-600 mt-1">Outstanding balance to be paid at checkout</p>
              </div>
              <span className="px-3 py-1 bg-yellow-100 text-yellow-700 text-xs font-semibold rounded-full">
                Pending
              </span>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-600 mb-2">Thank you for choosing KeyToGo Hotels!</p>
            <p className="text-xs text-gray-500">
              This is a computer-generated receipt and does not require a signature.
            </p>
            <p className="text-xs text-gray-500 mt-4">
              For inquiries, please contact our front desk at extension 0 or +256-123-456-789
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={handleDownloadPDF}
            className="flex-1 px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
          >
            <FaDownload />
            Download PDF
          </button>
          <button
            onClick={handlePrint}
            className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-white transition-colors flex items-center justify-center gap-2"
          >
            <FaPrint />
            Print Receipt
          </button>
        </div>
      </div>
    </div>
  )
}
