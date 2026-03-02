import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaFileInvoice, FaMoneyBillWave, FaCreditCard } from 'react-icons/fa'
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'
import { canPerformAction } from '../utils/permissions'

export default function Billing() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [filter, setFilter] = useState('all')

  const canModify = canPerformAction('Billing', 'MODIFY', user?.role)

  const invoices = [
    { id: 'INV-001', guestName: 'John Doe', roomNumber: '101', amount: 450, paid: 450, balance: 0, status: 'Paid', date: '2026-03-01' },
    { id: 'INV-002', guestName: 'Jane Smith', roomNumber: '103', amount: 750, paid: 300, balance: 450, status: 'Partial', date: '2026-03-02' },
    { id: 'INV-003', guestName: 'Bob Wilson', roomNumber: '205', amount: 320, paid: 0, balance: 320, status: 'Unpaid', date: '2026-03-02' },
  ]

  const stats = [
    { label: 'Total Revenue', value: '$1,520', icon: FaMoneyBillWave, color: 'text-green-600' },
    { label: 'Outstanding', value: '$770', icon: FaCreditCard, color: 'text-yellow-600' },
    { label: 'Invoices', value: '3', icon: FaFileInvoice, color: 'text-primary' },
  ]

  const filteredInvoices = filter === 'all' ? invoices : invoices.filter(inv => inv.status.toLowerCase() === filter)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary mb-1">Billing & Invoices</h1>
        <p className="text-sm text-text-secondary">
          Manage guest billing and payment records
        </p>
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
          {['all', 'paid', 'partial', 'unpaid'].map((status) => (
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
                <th className="px-4 py-3 font-semibold text-text-primary">Invoice #</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Guest</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Room</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Amount</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Paid</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Balance</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Status</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Date</th>
                {canModify && <th className="px-4 py-3 text-right font-semibold text-text-primary">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.map((invoice) => (
                <tr key={invoice.id} className="border-t border-border">
                  <td className="px-4 py-3 font-semibold text-primary">{invoice.id}</td>
                  <td className="px-4 py-3 text-text-primary">{invoice.guestName}</td>
                  <td className="px-4 py-3 text-text-secondary">{invoice.roomNumber}</td>
                  <td className="px-4 py-3 text-text-primary font-semibold">${invoice.amount}</td>
                  <td className="px-4 py-3 text-green-600 font-semibold">${invoice.paid}</td>
                  <td className="px-4 py-3 text-red-600 font-semibold">${invoice.balance}</td>
                  <td className="px-4 py-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      invoice.status === 'Paid' ? 'bg-green-100 text-green-800' :
                      invoice.status === 'Partial' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {invoice.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-text-secondary">{invoice.date}</td>
                  {canModify && (
                    <td className="px-4 py-3 text-right">
                      <button 
                        onClick={() => navigate(`/folio/${invoice.id}`)}
                        className="text-primary hover:underline mr-3 text-sm font-medium"
                      >
                        View Folio
                      </button>
                      <button className="text-primary hover:underline text-sm font-medium">Print</button>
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
