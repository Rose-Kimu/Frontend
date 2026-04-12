import { useState, useEffect } from 'react'
import { FaSearch } from 'react-icons/fa'
import Input from '../components/Input'
import Button from '../components/Button'
import { useAuth, API } from '../context/AuthContext'
import { canPerformAction } from '../utils/permissions'

interface Guest {
  id: string
  firstName: string
  lastName: string
  email: string
  status: string
  phoneNumber: string
  bookingCount: number
}

export default function Guests() {
  const { user } = useAuth()
  const [guests, setGuests] = useState<Guest[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
  })

  const canCreate = canPerformAction('Employees', 'CREATE', user?.role)
  const canModify = canPerformAction('Employees', 'MODIFY', user?.role)

  const fetchGuests = async () => {
    try {
      const res = await API.get('/guests/')
      // StandardizedResponseMixin wraps list in { data: [...] }
      const data = res.data?.data || res.data?.results || (Array.isArray(res.data) ? res.data : [])
      setGuests(data)
    } catch (err) {
      console.error('Failed to load guests:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchGuests() }, [])

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await API.post('/auth/register/', {
        first_name: formData.firstName,
        last_name: formData.lastName,
        email: formData.email,
        phone_number: formData.phoneNumber,
      })
      alert(`Guest registered! Credentials emailed to ${formData.email}`)
      setShowForm(false)
      setFormData({ firstName: '', lastName: '', email: '', phoneNumber: '' })
      fetchGuests()
    } catch (err: any) {
      const msg = err.response?.data?.email?.[0]
        || err.response?.data?.detail
        || err.response?.data?.message
        || 'Failed to register guest.'
      alert(`Error: ${msg}`)
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggleStatus = async (guest: Guest) => {
    setTogglingId(guest.id)
    const newStatus = guest.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
    try {
      await API.patch(`/guests/${guest.id}/`, { status: newStatus })
      setGuests(prev => prev.map(g => g.id === guest.id ? { ...g, status: newStatus } : g))
    } catch (err) {
      console.error('Failed to update status:', err)
      alert('Failed to update guest status.')
    } finally {
      setTogglingId(null)
    }
  }

  const filtered = guests.filter(g => {
    const name = `${g.firstName} ${g.lastName}`.toLowerCase()
    const matchSearch = name.includes(searchTerm.toLowerCase())
      || g.email.toLowerCase().includes(searchTerm.toLowerCase())
      || (g.phoneNumber || '').includes(searchTerm)
    const matchStatus = statusFilter === 'all'
      || (statusFilter === 'active' && g.status === 'ACTIVE')
      || (statusFilter === 'inactive' && g.status === 'INACTIVE')
    return matchSearch && matchStatus
  })

  const activeCount = guests.filter(g => g.status === 'ACTIVE').length
  const inactiveCount = guests.filter(g => g.status === 'INACTIVE').length
  const withBookings = guests.filter(g => g.bookingCount > 0).length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-text-primary mb-1">Guest Management</h1>
          <p className="text-sm text-text-secondary">View and manage registered guest accounts</p>
        </div>
        {canCreate && (
          <div className="w-48">
            <Button onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : 'Register Guest'}
            </Button>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="rounded-xl border border-border p-4">
          <p className="text-sm text-text-secondary mb-1">Total Guests</p>
          <p className="text-2xl font-bold text-text-primary">{guests.length}</p>
        </div>
        <div className="rounded-xl border border-border p-4">
          <p className="text-sm text-text-secondary mb-1">Active</p>
          <p className="text-2xl font-bold text-green-600">{activeCount}</p>
        </div>
        <div className="rounded-xl border border-border p-4">
          <p className="text-sm text-text-secondary mb-1">Inactive</p>
          <p className="text-2xl font-bold text-yellow-600">{inactiveCount}</p>
        </div>
        <div className="rounded-xl border border-border p-4">
          <p className="text-sm text-text-secondary mb-1">With Bookings</p>
          <p className="text-2xl font-bold text-primary">{withBookings}</p>
        </div>
      </div>

      {/* Registration Form */}
      {showForm && canCreate && (
        <div className="rounded-xl border border-border p-6">
          <h2 className="text-lg font-bold text-text-primary mb-4">Register New Guest</h2>
          <p className="text-sm text-text-secondary mb-4">
            A password will be auto-generated and emailed to the guest.
          </p>
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="First Name *"
                value={formData.firstName}
                onChange={e => setFormData({ ...formData, firstName: e.target.value })}
                placeholder="John"
                required
              />
              <Input
                label="Last Name *"
                value={formData.lastName}
                onChange={e => setFormData({ ...formData, lastName: e.target.value })}
                placeholder="Doe"
                required
              />
              <Input
                label="Email *"
                type="email"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
                placeholder="guest@example.com"
                required
              />
              <Input
                label="Phone Number *"
                type="tel"
                value={formData.phoneNumber}
                onChange={e => setFormData({ ...formData, phoneNumber: e.target.value })}
                placeholder="+250 788 000 000"
                required
              />
            </div>
            <div className="w-48">
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Registering...' : 'Register Guest'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" size={14} />
          <input
            type="text"
            placeholder="Search by name, email or phone..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-border rounded-lg text-sm outline-none focus:border-primary"
          />
        </div>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 border border-border rounded-lg text-sm outline-none focus:border-primary"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-input-bg text-left">
            <tr>
              <th className="px-4 py-3 font-semibold text-text-primary">Name</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Email</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Phone</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Bookings</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Status</th>
              {canModify && <th className="px-4 py-3 text-right font-semibold text-text-primary">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-text-secondary">Loading...</td></tr>
            )}
            {!loading && filtered.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-text-secondary">No guests found.</td></tr>
            )}
            {filtered.map(guest => (
              <tr key={guest.id} className="border-t border-border hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-blue-500 text-white flex items-center justify-center text-xs font-bold">
                      {(guest.firstName?.[0] || '?').toUpperCase()}{(guest.lastName?.[0] || '').toUpperCase()}
                    </div>
                    <span className="font-semibold text-text-primary">
                      {guest.firstName} {guest.lastName}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-text-secondary">{guest.email}</td>
                <td className="px-4 py-3 text-text-secondary">{guest.phoneNumber || '—'}</td>
                <td className="px-4 py-3">
                  <span className={`font-semibold ${guest.bookingCount > 0 ? 'text-primary' : 'text-text-secondary'}`}>
                    {guest.bookingCount}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    guest.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {guest.status === 'ACTIVE' ? 'Active' : 'Inactive'}
                  </span>
                </td>
                {canModify && (
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleToggleStatus(guest)}
                      disabled={togglingId === guest.id}
                      className="text-sm font-medium text-primary hover:underline disabled:opacity-50"
                    >
                      {guest.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="px-4 py-3 border-t border-border bg-gray-50">
          <span className="text-sm text-text-secondary">
            Showing {filtered.length} of {guests.length} guests
          </span>
        </div>
      </div>
    </div>
  )
}
