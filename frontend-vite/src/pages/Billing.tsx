import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaFileInvoice, FaMoneyBillWave, FaCreditCard } from 'react-icons/fa'
import { useAuth } from '../context/AuthContext'
import { API } from '../context/AuthContext'
import { canPerformAction } from '../utils/permissions'

interface Payment {
  id: string
  transactionId: string
  booking: string | null
  membership: string | null
  amount: string
  currency: string
  paymentMethod: string
  status: string
  createdAt: string
  metadata?: any
}

const STATUS_COLORS: Record<string, string> = {
  completed: 'bg-green-100 text-green-800',
  pending: 'bg-yellow-100 text-yellow-800',
  failed: 'bg-red-100 text-red-800',
}

export default function Billing() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  const canModify = canPerformAction('Billing', 'MODIFY', user?.role)

  useEffect(() => {
    API.get('/payments/').then(res => {
      const data = Array.isArray(res.data) ? res.data : (res.data.results || res.data.data || [])
      setPayments(data)
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  const filtered = filter === 'all' ? payments : payments.filter(p => p.status === filter)

  const totalRevenue = payments.filter(p => p.status === 'completed').reduce((s, p) => s + parseFloat(p.amount || '0'), 0)
  const totalPending = payments.filter(p => p.status === 'pending').reduce((s, p) => s + parseFloat(p.amount || '0'), 0)

  const stats = [
    { label: 'Total Revenue', value: `$${totalRevenue.toFixed(2)}`, icon: FaMoneyBillWave, color: 'text-green-600' },
    { label: 'Pending', value: `$${totalPending.toFixed(2)}`, icon: FaCreditCard, color: 'text-yellow-600' },
    { label: 'Transactions', value: payments.length, icon: FaFileInvoice, color: 'text-primary' },
  ]

  const getMethodLabel = (method: string) => {
    const labels: Record<string, string> = {
      cash: 'Cash',
      mobile_money: 'Mobile Money',
      bank_transfer: 'Bank Transfer',
      card: 'Card',
      flutterwave: 'Flutterwave',
    }
    return labels[method] || method
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary mb-1">Billing & Invoices</h1>
        <p className="text-sm text-text-secondary">Manage guest billing and payment records</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat, idx) => {
          const Icon = stat.icon
          return (
            <div key={idx} className="rounded-xl border border-border p-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-text-secondary font-medium">{stat.label}</p>
                <Icon className={`text-2xl ${stat.color}`} />
              </div>
              <p className="text-3xl font-bold text-text-primary">{stat.value}</p>
            </div>
          )
        })}
      </div>

      <div className="rounded-xl border border-border p-6">
        <div className="flex flex-wrap gap-3 mb-6">
          {['all', 'completed', 'pending', 'failed'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors capitalize ${
                filter === status
                  ? 'bg-primary text-white'
                  : 'bg-input-bg text-text-primary hover:bg-gray-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-input-bg text-left">
              <tr>
                <th className="px-4 py-3 font-semibold text-text-primary">Transaction ID</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Type</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Amount</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Currency</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Method</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Status</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Date</th>
                {canModify && <th className="px-4 py-3 text-right font-semibold text-text-primary">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-text-secondary">Loading...</td></tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-text-secondary">No payments found.</td></tr>
              )}
              {filtered.map((payment) => (
                <tr key={payment.id} className="border-t border-border">
                  <td className="px-4 py-3 font-semibold text-primary text-xs">{payment.transactionId || payment.id.slice(0, 8)}</td>
                  <td className="px-4 py-3 text-text-secondary">
                    {payment.booking ? 'Booking' : payment.membership ? 'Membership' : '—'}
                  </td>
                  <td className="px-4 py-3 text-text-primary font-semibold">${parseFloat(payment.amount).toFixed(2)}</td>
                  <td className="px-4 py-3 text-text-secondary">{payment.currency}</td>
                  <td className="px-4 py-3 text-text-secondary">{getMethodLabel(payment.paymentMethod)}</td>
                  <td className="px-4 py-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${STATUS_COLORS[payment.status] || 'bg-gray-100 text-gray-800'}`}>
                      {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-text-secondary">{payment.createdAt?.slice(0, 10)}</td>
                  {canModify && (
                    <td className="px-4 py-3 text-right">
                      {payment.booking && (
                        <button
                          onClick={() => navigate(`/folio/${payment.booking}`)}
                          className="text-primary hover:underline mr-3 text-sm font-medium"
                        >
                          View Folio
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
