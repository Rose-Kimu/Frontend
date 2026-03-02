import { useState } from 'react'
import { RoomStatus } from '../types'
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'
import { canPerformAction } from '../utils/permissions'

export default function RoomManagement() {
  const { user } = useAuth()
  const [rooms] = useState([
    { id: '1', roomNumber: '101', status: 'Available' as RoomStatus, type: 'Single', rate: 100 },
    { id: '2', roomNumber: '102', status: 'Occupied' as RoomStatus, type: 'Double', rate: 150 },
    { id: '3', roomNumber: '103', status: 'Reserved' as RoomStatus, type: 'Suite', rate: 250 },
    { id: '4', roomNumber: '104', status: 'Under Cleaning' as RoomStatus, type: 'Single', rate: 100 },
    { id: '5', roomNumber: '105', status: 'Under Maintenance' as RoomStatus, type: 'Double', rate: 150 },
  ])

  const canCreate = canPerformAction('Rooms', 'CREATE', user?.role)
  const canModify = canPerformAction('Rooms', 'MODIFY', user?.role)
  const canDelete = canPerformAction('Rooms', 'DELETE', user?.role)

  const getStatusColor = (status: RoomStatus) => {
    const colors = {
      'Available': 'bg-green-100 text-green-800',
      'Occupied': 'bg-blue-100 text-blue-800',
      'Reserved': 'bg-yellow-100 text-yellow-800',
      'Under Cleaning': 'bg-orange-100 text-orange-800',
      'Under Maintenance': 'bg-red-100 text-red-800',
    }
    return colors[status]
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-text-primary mb-1">Room Management</h1>
          <p className="text-sm text-text-secondary">
            Manage room inventory and status
          </p>
        </div>
        {canCreate && (
          <div className="w-40">
            <Button>Add Room</Button>
          </div>
        )}
      </div>

      {!canCreate && (
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">
            <span className="font-semibold">View Only:</span> You don't have permission to add or modify rooms.
          </p>
        </div>
      )}
      
      <div className="rounded-xl border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-input-bg text-left">
            <tr>
              <th className="px-4 py-3 font-semibold text-text-primary">Room Number</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Type</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Rate/Night</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Status</th>
              {(canModify || canDelete) && (
                <th className="px-4 py-3 text-right font-semibold text-text-primary">Actions</th>
              )}
            </tr>
          </thead>
          <tbody>
            {rooms.map((room) => (
              <tr key={room.id} className="border-t border-border">
                <td className="px-4 py-3 font-semibold text-text-primary">{room.roomNumber}</td>
                <td className="px-4 py-3 text-text-secondary">{room.type}</td>
                <td className="px-4 py-3 text-text-secondary">${room.rate}</td>
                <td className="px-4 py-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(room.status)}`}>
                    {room.status}
                  </span>
                </td>
                {(canModify || canDelete) && (
                  <td className="px-4 py-3 text-right">
                    {canModify && (
                      <>
                        <button className="text-primary hover:underline mr-3 text-sm font-medium">Edit</button>
                        <button className="text-primary hover:underline text-sm font-medium">Change Status</button>
                      </>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
