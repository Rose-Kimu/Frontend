import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaSearch, FaFilter, FaFileInvoice } from 'react-icons/fa'
import { useAuth } from '../context/AuthContext'
import { API } from '../context/AuthContext'
import { canPerformAction } from '../utils/permissions'

interface GuestRow {
  id: string
  bookingReference: string
  guestInfo: { name: string; email?: string; phone?: string }
  roomDetails: { roomNumber: string } | null
  checkInDate: string
  checkOutDate: string
  status: string
  totalAmount: string
  amountPaid: string
}

const STATUS_DISPLAY: Record<string, string> = {
  pending: 'Reserved',
  confirmed: 'Confirmed',
  checked_in: 'Checked In',
  checked_out: 'Checked Out',
  cancelled: 'Cancelled',
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-blue-100 text-blue-700',
  confirmed: 'bg-yellow-100 text-yellow-700',
  checked_in: 'bg-green-100 text-green-700',
  checked_out: 'bg-gray-100 text-gray-700',
  cancelled: 'bg-red-100 text-red-700',
}

export default function Guests() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [bookings, setBookings] = useState<GuestRow[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const canView = canPerformAction('Billing', 'LIST', user?.role)

  useEffect(() => {
    API.get('/bookings/').then(res => {
      const data = Array.isArray(res.data) ? res.data : (res.data.results || res.data.data || [])
      setBookings(data)
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  const filtered = bookings.filter(b => {
    const name = b.guestInfo?.name?.toLowerCase() || ''
    const room = b.roomDetails?.roomNumber || ''
    const ref = b.bookingReference?.toLowerCase() || ''
    const matchesSearch = name.includes(searchTerm.toLowerCase()) ||
      room.includes(searchTerm) ||
      ref.includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || b.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const totalOutstanding = bookings.reduce((sum, b) => {
    const balance = parseFloat(b.totalAmount || '0') - parseFloat(b.amountPaid || '0')
    return sum + (balance > 0 ? balance : 0)
  }, 0)

  const stats = [
    { label: 'Total Bookings', value: bookings.length, color: 'text-primary' },
    { label: 'Checked In', value: bookings.filter(b => b.status === 'checked_in').length, color: 'text-green-600' },
    { label: 'Pending/Confirmed', value: bookings.filter(b => b.status === 'pending' || b.status === 'confirmed').length, color: 'text-yellow-600' },
    { label: 'Outstanding', value: `$${totalOutstanding.toFixed(2)}`, color: 'text-red-600' },
  ]

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Billing & Folio</h1>
            <p className="text-sm text-gray-500">Manage guest information and billing folios</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {stats.map((stat, idx) => (
            <div key={idx} className="rounded-lg border border-gray-200 p-5 bg-white">
              <p className="text-xs text-gray-600 font-medium mb-2 uppercase tracking-wide">{stat.label}</p>
              <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  placeholder="Search by name, room, or booking reference..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:border-primary"
                />
              </div>
              <div className="flex gap-3">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium outline-none focus:border-primary"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Reserved</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="checked_in">Checked In</option>
                  <option value="checked_out">Checked Out</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <button className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 flex items-center gap-2">
                  <FaFilter size={14} />
                  Filters
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left text-xs font-semibold text-gray-600 py-3 px-6 uppercase tracking-wider">Guest</th>
                  <th className="text-left text-xs font-semibold text-gray-600 py-3 px-6 uppercase tracking-wider">Room</th>
                  <th className="text-left text-xs font-semibold text-gray-600 py-3 px-6 uppercase tracking-wider">Check-in</th>
                  <th className="text-left text-xs font-semibold text-gray-600 py-3 px-6 uppercase tracking-wider">Check-out</th>
                  <th className="text-left text-xs font-semibold text-gray-600 py-3 px-6 uppercase tracking-wider">Booking Ref</th>
                  <th className="text-left text-xs font-semibold text-gray-600 py-3 px-6 uppercase tracking-wider">Status</th>
                  <th className="text-right text-xs font-semibold text-gray-600 py-3 px-6 uppercase tracking-wider">Balance</th>
                  {canView && <th className="text-right text-xs font-semibold text-gray-600 py-3 px-6 uppercase tracking-wider">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading && (
                  <tr><td colSpan={8} className="text-center py-10 text-gray-500">Loading...</td></tr>
                )}
                {!loading && filtered.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center py-16">
                      <p className="text-gray-600 font-medium">No guests found</p>
                    </td>
                  </tr>
                )}
                {filtered.map((b) => {
                  const balance = parseFloat(b.totalAmount || '0') - parseFloat(b.amountPaid || '0')
                  const initials = (b.guestInfo?.name || 'G').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
                  return (
                    <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-blue-600 text-white flex items-center justify-center text-sm font-bold">
                            {initials}
                          </div>
                          <span className="text-sm font-semibold text-gray-900">{b.guestInfo?.name || '—'}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-sm font-semibold text-gray-900">{b.roomDetails?.roomNumber || '—'}</td>
                      <td className="py-4 px-6 text-sm text-gray-600">{b.checkInDate}</td>
                      <td className="py-4 px-6 text-sm text-gray-600">{b.checkOutDate}</td>
                      <td className="py-4 px-6 text-sm font-medium text-primary">{b.bookingReference}</td>
                      <td className="py-4 px-6">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_COLORS[b.status] || 'bg-gray-100 text-gray-700'}`}>
                          {STATUS_DISPLAY[b.status] || b.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <span className={`text-sm font-bold ${balance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                          ${balance.toFixed(2)}
                        </span>
                      </td>
                      {canView && (
                        <td className="py-4 px-6 text-right">
                          <button
                            onClick={() => navigate(`/folio/${b.id}`)}
                            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-primary hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <FaFileInvoice size={14} />
                            View Folio
                          </button>
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
            <span className="text-sm text-gray-600">Showing {filtered.length} of {bookings.length} bookings</span>
          </div>
        </div>
      </div>
    </div>
  )
}
