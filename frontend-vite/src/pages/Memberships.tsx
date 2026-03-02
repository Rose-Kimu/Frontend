import { useState } from 'react'
import { FaPlus, FaStar, FaCheckCircle } from 'react-icons/fa'
import { useAuth } from '../context/AuthContext'
import { canPerformAction } from '../utils/permissions'

interface MembershipTier {
  id: string
  name: string
  points: number
  price: number
  duration: string
  benefits: string[]
  color: string
}

export default function Memberships() {
  const { user } = useAuth()
  const [selectedTier, setSelectedTier] = useState<string | null>(null)

  const canCreate = canPerformAction('Memberships', 'CREATE', user?.role)

  const membershipTiers: MembershipTier[] = [
    {
      id: '1',
      name: 'Bronze',
      points: 0,
      price: 99,
      duration: '3 months',
      benefits: [
        'Access to swimming pool',
        'Basic gym equipment',
        '10% discount on F&B',
        'Late check-out until 2 PM'
      ],
      color: 'from-orange-400 to-orange-600'
    },
    {
      id: '2',
      name: 'Silver',
      points: 2500,
      price: 199,
      duration: '6 months',
      benefits: [
        'All Bronze benefits',
        'Access to spa facilities',
        '15% discount on F&B',
        'Complimentary room upgrade',
        'Late check-out until 4 PM',
        'Priority booking'
      ],
      color: 'from-gray-400 to-gray-600'
    },
    {
      id: '3',
      name: 'Gold Elite',
      points: 7500,
      price: 399,
      duration: '12 months',
      benefits: [
        'All Silver benefits',
        'Exclusive lounge access',
        '20% discount on F&B',
        'Complimentary airport transfers',
        'Late check-out until 6 PM',
        'Dedicated concierge service',
        'Free spa session monthly'
      ],
      color: 'from-yellow-400 to-yellow-600'
    },
    {
      id: '4',
      name: 'Platinum',
      points: 15000,
      price: 799,
      duration: '12 months',
      benefits: [
        'All Gold benefits',
        'Unlimited facility access',
        '30% discount on all services',
        'Complimentary suite upgrades',
        'Personal butler service',
        'Priority reservations',
        'Exclusive events access',
        'Complimentary valet parking'
      ],
      color: 'from-purple-400 to-purple-600'
    }
  ]

  const members = [
    { id: '1', name: 'John Doe', tier: 'Gold Elite', points: 8500, expiryDate: '2026-12-31', status: 'Active' },
    { id: '2', name: 'Jane Smith', tier: 'Silver', points: 3200, expiryDate: '2026-08-15', status: 'Active' },
    { id: '3', name: 'Bob Wilson', tier: 'Bronze', points: 1200, expiryDate: '2026-06-30', status: 'Active' },
    { id: '4', name: 'Alice Johnson', tier: 'Platinum', points: 18000, expiryDate: '2027-03-15', status: 'Active' },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Membership Management</h1>
          <p className="text-sm text-gray-600">
            Manage membership tiers and member benefits
          </p>
        </div>
        {canCreate && (
          <button className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity flex items-center gap-2">
            <FaPlus />
            Add Member
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <p className="text-xs text-gray-600 font-medium mb-2 uppercase tracking-wide">Total Members</p>
          <p className="text-3xl font-bold text-primary">{members.length}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <p className="text-xs text-gray-600 font-medium mb-2 uppercase tracking-wide">Active</p>
          <p className="text-3xl font-bold text-green-600">
            {members.filter(m => m.status === 'Active').length}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <p className="text-xs text-gray-600 font-medium mb-2 uppercase tracking-wide">Gold+ Members</p>
          <p className="text-3xl font-bold text-yellow-600">
            {members.filter(m => m.tier === 'Gold Elite' || m.tier === 'Platinum').length}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <p className="text-xs text-gray-600 font-medium mb-2 uppercase tracking-wide">Total Points</p>
          <p className="text-3xl font-bold text-purple-600">
            {members.reduce((sum, m) => sum + m.points, 0).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Membership Tiers */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">Membership Tiers</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {membershipTiers.map((tier) => (
            <div
              key={tier.id}
              className="bg-white rounded-lg border-2 border-gray-200 overflow-hidden hover:shadow-xl transition-all hover:scale-105"
            >
              {/* Header */}
              <div className={`bg-gradient-to-r ${tier.color} p-6 text-white`}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-2xl font-bold">{tier.name}</h3>
                  <FaStar size={24} />
                </div>
                <p className="text-sm opacity-90">{tier.points > 0 ? `${tier.points.toLocaleString()} Points` : 'Entry Level'}</p>
              </div>

              {/* Price */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-gray-900">${tier.price}</span>
                  <span className="text-sm text-gray-600">/ {tier.duration}</span>
                </div>
              </div>

              {/* Benefits */}
              <div className="p-6">
                <p className="text-sm font-semibold text-gray-900 mb-3">Your Benefits:</p>
                <ul className="space-y-2">
                  {tier.benefits.map((benefit, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                      <FaCheckCircle className="text-green-500 flex-shrink-0 mt-0.5" size={14} />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action */}
              <div className="p-6 pt-0">
                <button className="w-full px-4 py-3 bg-primary text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity">
                  Explore All Benefits
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Current Members */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">Current Members</h2>
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left text-xs font-semibold text-gray-600 py-3 px-6 uppercase tracking-wider">Member</th>
                <th className="text-left text-xs font-semibold text-gray-600 py-3 px-6 uppercase tracking-wider">Tier</th>
                <th className="text-left text-xs font-semibold text-gray-600 py-3 px-6 uppercase tracking-wider">Points</th>
                <th className="text-left text-xs font-semibold text-gray-600 py-3 px-6 uppercase tracking-wider">Expiry Date</th>
                <th className="text-left text-xs font-semibold text-gray-600 py-3 px-6 uppercase tracking-wider">Status</th>
                <th className="text-right text-xs font-semibold text-gray-600 py-3 px-6 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {members.map((member) => (
                <tr key={member.id} className="hover:bg-gray-50">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-blue-600 text-white flex items-center justify-center text-sm font-bold">
                        {member.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <span className="text-sm font-semibold text-gray-900">{member.name}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700">
                      {member.tier}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-sm font-semibold text-gray-900">
                    {member.points.toLocaleString()}
                  </td>
                  <td className="py-4 px-6 text-sm text-gray-600">{member.expiryDate}</td>
                  <td className="py-4 px-6">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                      {member.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <button className="text-sm font-semibold text-primary hover:underline">
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
