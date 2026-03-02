import { useState } from 'react'
import { FaPlus, FaEdit, FaTrash, FaClock, FaUsers, FaCheckCircle, FaTimesCircle } from 'react-icons/fa'
import { useAuth } from '../context/AuthContext'
import { canPerformAction } from '../utils/permissions'

interface Facility {
  id: string
  name: string
  description: string
  status: 'Available' | 'Full' | 'Closed'
  openingTime: string
  closingTime: string
  maxCapacity: number
  currentOccupancy: number
  image: string
}

export default function Facilities() {
  const { user } = useAuth()
  const [showForm, setShowForm] = useState(false)
  const [selectedFacility, setSelectedFacility] = useState<Facility | null>(null)

  const canCreate = canPerformAction('Facilities', 'CREATE', user?.role)
  const canModify = canPerformAction('Facilities', 'MODIFY', user?.role)

  const facilities: Facility[] = [
    {
      id: '1',
      name: 'Swimming Pool',
      description: 'Olympic-size heated pool with loungers',
      status: 'Available',
      openingTime: '06:00 AM',
      closingTime: '10:00 PM',
      maxCapacity: 50,
      currentOccupancy: 12,
      image: 'pool'
    },
    {
      id: '2',
      name: 'Fitness Center',
      description: 'State-of-the-art gym equipment',
      status: 'Available',
      openingTime: '05:00 AM',
      closingTime: '11:00 PM',
      maxCapacity: 30,
      currentOccupancy: 18,
      image: 'gym'
    },
    {
      id: '3',
      name: 'Spa & Wellness',
      description: 'Relaxation and massage services',
      status: 'Full',
      openingTime: '09:00 AM',
      closingTime: '09:00 PM',
      maxCapacity: 15,
      currentOccupancy: 15,
      image: 'spa'
    },
    {
      id: '4',
      name: 'Restaurant: The Gourmet Bistro',
      description: 'Fine dining experience',
      status: 'Available',
      openingTime: '07:00 AM',
      closingTime: '11:00 PM',
      maxCapacity: 80,
      currentOccupancy: 45,
      image: 'restaurant'
    },
    {
      id: '5',
      name: 'Conference Rooms',
      description: 'Professional meeting spaces',
      status: 'Closed',
      openingTime: '08:00 AM',
      closingTime: '06:00 PM',
      maxCapacity: 100,
      currentOccupancy: 0,
      image: 'conference'
    },
    {
      id: '6',
      name: 'Business Lounge',
      description: 'Quiet workspace with amenities',
      status: 'Available',
      openingTime: '24/7',
      closingTime: '24/7',
      maxCapacity: 25,
      currentOccupancy: 8,
      image: 'lounge'
    },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Available':
        return 'bg-green-100 text-green-700'
      case 'Full':
        return 'bg-red-100 text-red-700'
      case 'Closed':
        return 'bg-gray-100 text-gray-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const getOccupancyPercentage = (current: number, max: number) => {
    return (current / max) * 100
  }

  const getOccupancyColor = (percentage: number) => {
    if (percentage >= 90) return 'bg-red-500'
    if (percentage >= 70) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Facilities Management</h1>
          <p className="text-sm text-gray-600">
            Manage hotel facilities and monitor usage
          </p>
        </div>
        {canCreate && (
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"
          >
            <FaPlus />
            Add Facility
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <p className="text-xs text-gray-600 font-medium mb-2 uppercase tracking-wide">Total Facilities</p>
          <p className="text-3xl font-bold text-primary">{facilities.length}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <p className="text-xs text-gray-600 font-medium mb-2 uppercase tracking-wide">Available</p>
          <p className="text-3xl font-bold text-green-600">
            {facilities.filter(f => f.status === 'Available').length}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <p className="text-xs text-gray-600 font-medium mb-2 uppercase tracking-wide">Full</p>
          <p className="text-3xl font-bold text-red-600">
            {facilities.filter(f => f.status === 'Full').length}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <p className="text-xs text-gray-600 font-medium mb-2 uppercase tracking-wide">Closed</p>
          <p className="text-3xl font-bold text-gray-600">
            {facilities.filter(f => f.status === 'Closed').length}
          </p>
        </div>
      </div>

      {/* Facilities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {facilities.map((facility) => {
          const occupancyPercentage = getOccupancyPercentage(facility.currentOccupancy, facility.maxCapacity)
          
          return (
            <div key={facility.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow">
              {/* Image */}
              <div className="h-48 bg-gradient-to-br from-blue-400 to-blue-600 relative">
                <div className="absolute top-3 right-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(facility.status)}`}>
                    {facility.status}
                  </span>
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-white text-6xl opacity-20">
                    {facility.name.includes('Pool') && '🏊'}
                    {facility.name.includes('Fitness') && '💪'}
                    {facility.name.includes('Spa') && '💆'}
                    {facility.name.includes('Restaurant') && '🍽️'}
                    {facility.name.includes('Conference') && '👔'}
                    {facility.name.includes('Lounge') && '☕'}
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-5">
                <h3 className="text-lg font-bold text-gray-900 mb-2">{facility.name}</h3>
                <p className="text-sm text-gray-600 mb-4">{facility.description}</p>

                {/* Hours */}
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                  <FaClock className="text-gray-400" />
                  <span>{facility.openingTime} - {facility.closingTime}</span>
                </div>

                {/* Occupancy */}
                <div className="mb-4">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <div className="flex items-center gap-2">
                      <FaUsers className="text-gray-400" />
                      <span className="text-gray-600">Occupancy</span>
                    </div>
                    <span className="font-semibold text-gray-900">
                      {facility.currentOccupancy}/{facility.maxCapacity}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${getOccupancyColor(occupancyPercentage)}`}
                      style={{ width: `${occupancyPercentage}%` }}
                    ></div>
                  </div>
                </div>

                {/* Actions */}
                {canModify && (
                  <div className="flex gap-2 pt-3 border-t border-gray-200">
                    <button className="flex-1 px-3 py-2 text-sm font-semibold text-primary border border-primary rounded-lg hover:bg-blue-50 transition-colors flex items-center justify-center gap-2">
                      <FaEdit size={14} />
                      Edit
                    </button>
                    <button className="px-3 py-2 text-sm font-semibold text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition-colors">
                      <FaTrash size={14} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {!canModify && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-sm text-yellow-800">
            <strong>View Only:</strong> You don't have permission to create or modify facilities.
          </p>
        </div>
      )}
    </div>
  )
}
