import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaSearch, FaFilter, FaFileInvoice, FaPlus } from 'react-icons/fa'
import { useAuth } from '../context/AuthContext'
import { canPerformAction } from '../utils/permissions'

interface Guest {
  id: string
  name: string
  room: string
  checkIn: string
  checkOut: string
  bookingId: string
  status: 'Checked In' | 'Checked Out' | 'Reserved' | 'Unpaid Balance'
  balance: number
  avatar: string
}

export default function Guests() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const canView = canPerformAction('Billing', 'VIEW', user?.role)

  const guests: Guest[] = [
    {
      id: 'INV-001',
      name: 'Alex Sterling',
      room: '402',
      checkIn: 'May 18, 2024',
      checkOut: 'May 22, 2024',
      bookingId: '#KTG-882190',
      status: 'Unpaid Balance',
      balance: 893.56,
      avatar: 'AS'
    },
    {
      id: 'INV-002',
      name: 'John Doe',
      room: '101',
      checkIn: 'May 15, 2024',
      checkOut: 'May 20, 2024',
      bookingId: '#KTG-882145',
      status: 'Checked In',
      balance: 450.00,
      avatar: 'JD'
    },
    {
      id: 'INV-003',
      name: 'Jane Smith',
      room: '305',
      checkIn: 'May 10, 2024',
      checkOut: 'May 18, 2024',
      bookingId: '#KTG-882098',
      status: 'Checked Out',
      balance: 0,
      avatar: 'JS'
    },
    {
      id: 'INV-004',
      name: 'Bob Wilson',
      room: '205',
      checkIn: 'May 20, 2024',
      checkOut: 'May 25, 2024',
      bookingId: '#KTG-882201',
      status: 'Reserved',
      balance: 0,
      avatar: 'BW'
    },
    {
      id: 'INV-005',
      name: 'Sarah Johnson',
      room: '508',
      checkIn: 'May 16, 2024',
      checkOut: 'May 21, 2024',
      bookingId: '#KTG-882167',
      status: 'Checked In',
      balance: 1250.00,
      avatar: 'SJ'
    },
    {
      id: 'INV-006',
      name: 'Michael Brown',
      room: '310',
      checkIn: 'May 12, 2024',
      checkOut: 'May 19, 2024',
      bookingId: '#KTG-882123',
      status: 'Unpaid Balance',
      balance: 320.50,
      avatar: 'MB'
    }
  ]

  const filteredGuests = guests.filter(guest => {
    const matchesSearch = guest.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         guest.room.includes(searchTerm) ||
                         guest.bookingId.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || guest.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Checked In':
        return 'bg-green-100 text-green-700'
      case 'Checked Out':
        return 'bg-gray-100 text-gray-700'
      case 'Reserved':
        return 'bg-blue-100 text-blue-700'
      case 'Unpaid Balance':
        return 'bg-yellow-100 text-yellow-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const stats = [
    { label: 'Total Guests', value: guests.length, color: 'text-primary', bgColor: 'bg-blue-50' },
    { label: 'Checked In', value: guests.filter(g => g.status === 'Checked In').length, color: 'text-green-600', bgColor: 'bg-green-50' },
    { label: 'Unpaid Balance', value: guests.filter(g => g.status === 'Unpaid Balance').length, color: 'text-yellow-600', bgColor: 'bg-yellow-50' },
    { label: 'Total Outstanding', value: `$${guests.reduce((sum, g) => sum + g.balance, 0).toFixed(2)}`, color: 'text-red-600', bgColor: 'bg-red-50' }
  ]

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Billing & Folio</h1>
            <p className="text-sm text-gray-500">
              Manage guest information and billing folios
            </p>
          </div>
          <button className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity flex items-center gap-2">
            <FaPlus size={14} />
            New Guest
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {stats.map((stat, idx) => (
            <div key={idx} className={`rounded-lg border border-gray-200 p-5 bg-white ${stat.bgColor} bg-opacity-30`}>
              <p className="text-xs text-gray-600 font-medium mb-2 uppercase tracking-wide">{stat.label}</p>
              <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
          {/* Search and Filters */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  placeholder="Search by name, room, or booking ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-100 transition-all"
                />
              </div>
              <div className="flex gap-3">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium outline-none focus:border-primary focus:ring-2 focus:ring-blue-100 transition-all"
                >
                  <option value="all">All Status</option>
                  <option value="Checked In">Checked In</option>
                  <option value="Checked Out">Checked Out</option>
                  <option value="Reserved">Reserved</option>
                  <option value="Unpaid Balance">Unpaid Balance</option>
                </select>
                <button className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors flex items-center gap-2">
                  <FaFilter size={14} />
                  Filters
                </button>
              </div>
            </div>
          </div>

          {/* Guests Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left text-xs font-semibold text-gray-600 py-3 px-6 uppercase tracking-wider">Guest</th>
                  <th className="text-left text-xs font-semibold text-gray-600 py-3 px-6 uppercase tracking-wider">Room</th>
                  <th className="text-left text-xs font-semibold text-gray-600 py-3 px-6 uppercase tracking-wider">Check-in</th>
                  <th className="text-left text-xs font-semibold text-gray-600 py-3 px-6 uppercase tracking-wider">Check-out</th>
                  <th className="text-left text-xs font-semibold text-gray-600 py-3 px-6 uppercase tracking-wider">Booking ID</th>
                  <th className="text-left text-xs font-semibold text-gray-600 py-3 px-6 uppercase tracking-wider">Status</th>
                  <th className="text-right text-xs font-semibold text-gray-600 py-3 px-6 uppercase tracking-wider">Balance</th>
                  {canView && <th className="text-right text-xs font-semibold text-gray-600 py-3 px-6 uppercase tracking-wider">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredGuests.map((guest) => (
                  <tr key={guest.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-blue-600 text-white flex items-center justify-center text-sm font-bold shadow-sm">
                          {guest.avatar}
                        </div>
                        <span className="text-sm font-semibold text-gray-900">{guest.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-sm font-semibold text-gray-900">{guest.room}</span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-sm text-gray-600">{guest.checkIn}</span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-sm text-gray-600">{guest.checkOut}</span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-sm font-medium text-primary">{guest.bookingId}</span>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${getStatusColor(guest.status)}`}>
                        {guest.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <span className={`text-sm font-bold ${guest.balance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        ${guest.balance.toFixed(2)}
                      </span>
                    </td>
                    {canView && (
                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => navigate(`/folio/${guest.id}`)}
                          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-primary hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <FaFileInvoice size={14} />
                          View Folio
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredGuests.length === 0 && (
            <div className="text-center py-16">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                <FaSearch className="text-gray-400" size={24} />
              </div>
              <p className="text-gray-600 font-medium mb-1">No guests found</p>
              <p className="text-sm text-gray-500">Try adjusting your search or filter criteria</p>
            </div>
          )}

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between text-sm text-gray-600">
              <span>Showing {filteredGuests.length} of {guests.length} guests</span>
              <div className="flex gap-2">
                <button className="px-3 py-1.5 border border-gray-300 rounded hover:bg-white transition-colors text-sm font-medium">
                  Previous
                </button>
                <button className="px-3 py-1.5 bg-primary text-white rounded hover:opacity-90 transition-opacity text-sm font-medium">
                  1
                </button>
                <button className="px-3 py-1.5 border border-gray-300 rounded hover:bg-white transition-colors text-sm font-medium">
                  2
                </button>
                <button className="px-3 py-1.5 border border-gray-300 rounded hover:bg-white transition-colors text-sm font-medium">
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
