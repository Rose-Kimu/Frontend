import { useState, useEffect } from 'react'
import { FaPlus, FaStar, FaCheckCircle } from 'react-icons/fa'
import { useAuth } from '../context/AuthContext'
import { API } from '../context/AuthContext'
import { canPerformAction } from '../utils/permissions'

interface Package {
  id: string
  name: string
  price: string
  durationDays: number
  category: string
  maximumVisits: number | null
  includedFacilities: { id: string; name: string }[]
  status: string
}

interface Membership {
  id: string
  member: { id: string; fullname: string; email: string; phone: string; uniqueId: string }
  assignedPackage: { id: string; name: string }
  membershipStart: string
  membershipEnd: string
  visitsRemaining: number | null
}

const CATEGORY_COLORS: Record<string, string> = {
  STANDARD: 'from-orange-400 to-orange-600',
  PREMIUM: 'from-gray-400 to-gray-600',
  VIP: 'from-yellow-400 to-yellow-600',
}

export default function Memberships() {
  const { user } = useAuth()
  const [packages, setPackages] = useState<Package[]>([])
  const [memberships, setMemberships] = useState<Membership[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    fullname: '',
    phone: '',
    email: '',
    packageId: '',
    membershipStart: new Date().toISOString().slice(0, 10),
  })

  const canCreate = canPerformAction('Memberships', 'CREATE', user?.role)

  useEffect(() => {
    Promise.all([
      API.get('/packages/'),
      API.get('/memberships/'),
    ]).then(([pkgRes, memRes]) => {
      const pkgData = Array.isArray(pkgRes.data) ? pkgRes.data : (pkgRes.data.results || pkgRes.data.data || [])
      const memData = Array.isArray(memRes.data) ? memRes.data : (memRes.data.results || memRes.data.data || [])
      setPackages(pkgData)
      setMemberships(memData)
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.packageId) { alert('Please select a package.'); return }
    setSubmitting(true)
    try {
      await API.post('/memberships/', {
        fullname: formData.fullname,
        phone: formData.phone,
        email: formData.email,
        assigned_package: formData.packageId,
        membership_start: formData.membershipStart,
      })
      alert('Membership created successfully!')
      setShowAddForm(false)
      setFormData({ fullname: '', phone: '', email: '', packageId: '', membershipStart: new Date().toISOString().slice(0, 10) })
      // Reload memberships
      API.get('/memberships/').then(res => {
        const data = Array.isArray(res.data) ? res.data : (res.data.results || res.data.data || [])
        setMemberships(data)
      })
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.detail || 'Failed to create membership.'
      alert(`Error: ${msg}`)
    } finally {
      setSubmitting(false)
    }
  }

  const activeMemberships = memberships.filter(m => {
    const today = new Date().toISOString().slice(0, 10)
    return m.membershipEnd >= today
  })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Membership Management</h1>
          <p className="text-sm text-gray-600">Manage membership packages and members</p>
        </div>
        {canCreate && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold hover:opacity-90 flex items-center gap-2"
          >
            <FaPlus />
            {showAddForm ? 'Cancel' : 'Add Member'}
          </button>
        )}
      </div>

      {showAddForm && canCreate && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Create Membership</h2>
          <form onSubmit={handleAddMember} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
              <input value={formData.fullname} onChange={e => setFormData({...formData, fullname: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="Member name" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
              <input value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="+250..." required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="email@example.com" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Package *</label>
              <select value={formData.packageId} onChange={e => setFormData({...formData, packageId: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" required>
                <option value="">Select a package</option>
                {packages.filter(p => p.status === 'ACTIVE').map(p => (
                  <option key={p.id} value={p.id}>{p.name} — ${p.price} / {p.durationDays} days</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
              <input type="date" value={formData.membershipStart} onChange={e => setFormData({...formData, membershipStart: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" required />
            </div>
            <div className="flex items-end">
              <button type="submit" disabled={submitting}
                className="px-6 py-2 bg-primary text-white rounded-lg text-sm font-semibold hover:opacity-90 disabled:opacity-50">
                {submitting ? 'Creating...' : 'Create Membership'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <p className="text-xs text-gray-600 font-medium mb-2 uppercase tracking-wide">Total Members</p>
          <p className="text-3xl font-bold text-primary">{memberships.length}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <p className="text-xs text-gray-600 font-medium mb-2 uppercase tracking-wide">Active</p>
          <p className="text-3xl font-bold text-green-600">{activeMemberships.length}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <p className="text-xs text-gray-600 font-medium mb-2 uppercase tracking-wide">Packages</p>
          <p className="text-3xl font-bold text-yellow-600">{packages.filter(p => p.status === 'ACTIVE').length}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <p className="text-xs text-gray-600 font-medium mb-2 uppercase tracking-wide">Expired</p>
          <p className="text-3xl font-bold text-red-600">{memberships.length - activeMemberships.length}</p>
        </div>
      </div>

      {/* Packages */}
      {!loading && packages.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Membership Packages</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {packages.slice(0, 8).map((pkg) => (
              <div key={pkg.id} className="bg-white rounded-lg border-2 border-gray-200 overflow-hidden hover:shadow-xl transition-all hover:scale-105">
                <div className={`bg-gradient-to-r ${CATEGORY_COLORS[pkg.category] || 'from-blue-400 to-blue-600'} p-6 text-white`}>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xl font-bold">{pkg.name}</h3>
                    <FaStar size={20} />
                  </div>
                  <p className="text-sm opacity-90">{pkg.category}</p>
                </div>
                <div className="p-5 border-b border-gray-200">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-gray-900">${parseFloat(pkg.price).toFixed(0)}</span>
                    <span className="text-sm text-gray-600">/ {pkg.durationDays} days</span>
                  </div>
                  {pkg.maximumVisits && (
                    <p className="text-sm text-gray-500 mt-1">{pkg.maximumVisits} visits included</p>
                  )}
                </div>
                {pkg.includedFacilities.length > 0 && (
                  <div className="p-5">
                    <p className="text-sm font-semibold text-gray-900 mb-2">Facilities:</p>
                    <ul className="space-y-1">
                      {pkg.includedFacilities.map((f) => (
                        <li key={f.id} className="flex items-center gap-2 text-sm text-gray-700">
                          <FaCheckCircle className="text-green-500 flex-shrink-0" size={12} />
                          {f.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Members Table */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">Current Members</h2>
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left text-xs font-semibold text-gray-600 py-3 px-6 uppercase tracking-wider">Member</th>
                <th className="text-left text-xs font-semibold text-gray-600 py-3 px-6 uppercase tracking-wider">Package</th>
                <th className="text-left text-xs font-semibold text-gray-600 py-3 px-6 uppercase tracking-wider">Visits Left</th>
                <th className="text-left text-xs font-semibold text-gray-600 py-3 px-6 uppercase tracking-wider">Expires</th>
                <th className="text-left text-xs font-semibold text-gray-600 py-3 px-6 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading && (
                <tr><td colSpan={5} className="text-center py-8 text-gray-500">Loading...</td></tr>
              )}
              {!loading && memberships.length === 0 && (
                <tr><td colSpan={5} className="text-center py-8 text-gray-500">No memberships found.</td></tr>
              )}
              {memberships.map((m) => {
                const today = new Date().toISOString().slice(0, 10)
                const isActive = m.membershipEnd >= today
                return (
                  <tr key={m.id} className="hover:bg-gray-50">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-blue-600 text-white flex items-center justify-center text-sm font-bold">
                          {(m.member?.fullname || 'M').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{m.member?.fullname}</p>
                          <p className="text-xs text-gray-500">{m.member?.uniqueId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700">
                        {m.assignedPackage?.name}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm font-semibold text-gray-900">
                      {m.visitsRemaining === null ? '∞' : m.visitsRemaining}
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-600">{m.membershipEnd}</td>
                    <td className="py-4 px-6">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {isActive ? 'Active' : 'Expired'}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
