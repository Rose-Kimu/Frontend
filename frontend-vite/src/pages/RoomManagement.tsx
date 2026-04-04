import { useState, useEffect } from 'react'
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'
import { API } from '../context/AuthContext'
import { canPerformAction } from '../utils/permissions'

interface Room {
  id: string
  roomNumber: string
  status: string
  isActive: boolean
  floor: string
  roomTypeDetails: {
    id: string
    name: string
    pricePerNight: string
    capacity: number
  } | null
}

interface RoomType {
  id: string
  name: string
  description: string
  pricePerNight: string
  capacity: number
  amenities: string[]
}

const STATUS_DISPLAY: Record<string, string> = {
  available: 'Available',
  occupied: 'Occupied',
  reserved: 'Reserved',
  under_cleaning: 'Under Cleaning',
  under_maintenance: 'Under Maintenance',
}

const STATUS_COLORS: Record<string, string> = {
  available: 'bg-green-100 text-green-800',
  occupied: 'bg-blue-100 text-blue-800',
  reserved: 'bg-yellow-100 text-yellow-800',
  under_cleaning: 'bg-orange-100 text-orange-800',
  under_maintenance: 'bg-red-100 text-red-800',
}

export default function RoomManagement() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState<'rooms' | 'types'>('rooms')
  const [rooms, setRooms] = useState<Room[]>([])
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Add Room modal state
  const [showAddModal, setShowAddModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [newRoom, setNewRoom] = useState({
    roomNumber: '',
    roomType: '',
    floor: '',
    status: 'available',
    isActive: true,
  })

  // Add Room Type modal state
  const [showTypeModal, setShowTypeModal] = useState(false)
  const [savingType, setSavingType] = useState(false)
  const [typeFormError, setTypeFormError] = useState('')
  const [newType, setNewType] = useState({
    name: '',
    description: '',
    pricePerNight: '',
    capacity: '2',
    amenities: '',
  })

  const canCreate = canPerformAction('Rooms', 'CREATE', user?.role)
  const canModify = canPerformAction('Rooms', 'MODIFY', user?.role)

  const fetchData = async () => {
    try {
      const [roomsRes, typesRes] = await Promise.all([
        API.get('/rooms/'),
        API.get('/room-types/'),
      ])
      const data = Array.isArray(roomsRes.data) ? roomsRes.data : (roomsRes.data.results || roomsRes.data.data || [])
      setRooms(data)
      const types = Array.isArray(typesRes.data) ? typesRes.data : (typesRes.data.results || typesRes.data.data || [])
      setRoomTypes(types)
    } catch (err: any) {
      setError('Failed to load rooms.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const handleAddRoom = async () => {
    setFormError('')
    if (!newRoom.roomNumber.trim()) { setFormError('Room number is required.'); return }
    if (!newRoom.roomType) { setFormError('Please select a room type.'); return }
    setSaving(true)
    try {
      const res = await API.post('/rooms/', {
        room_number: newRoom.roomNumber,
        room_type: newRoom.roomType,
        floor: newRoom.floor,
        status: newRoom.status,
        is_active: newRoom.isActive,
      })
      setRooms(prev => [...prev, res.data])
      setShowAddModal(false)
      setNewRoom({ roomNumber: '', roomType: '', floor: '', status: 'available', isActive: true })
    } catch (err: any) {
      const msg = err.response?.data?.room_number?.[0]
        || err.response?.data?.detail
        || err.response?.data?.message
        || 'Failed to create room.'
      setFormError(msg)
    } finally {
      setSaving(false)
    }
  }

  const handleAddRoomType = async () => {
    setTypeFormError('')
    if (!newType.name.trim()) { setTypeFormError('Name is required.'); return }
    if (!newType.pricePerNight || isNaN(Number(newType.pricePerNight))) {
      setTypeFormError('Enter a valid price per night.'); return
    }
    setSavingType(true)
    try {
      const amenitiesArray = newType.amenities
        ? newType.amenities.split(',').map(a => a.trim()).filter(Boolean)
        : []
      const res = await API.post('/room-types/', {
        name: newType.name,
        description: newType.description,
        price_per_night: newType.pricePerNight,
        capacity: parseInt(newType.capacity) || 2,
        amenities: amenitiesArray,
      })
      setRoomTypes(prev => [...prev, res.data])
      setShowTypeModal(false)
      setNewType({ name: '', description: '', pricePerNight: '', capacity: '2', amenities: '' })
    } catch (err: any) {
      const msg = err.response?.data?.name?.[0]
        || err.response?.data?.detail
        || err.response?.data?.message
        || 'Failed to create room type.'
      setTypeFormError(msg)
    } finally {
      setSavingType(false)
    }
  }

  const handleStatusChange = async (roomId: string, newStatus: string) => {
    try {
      await API.patch(`/rooms/${roomId}/`, { status: newStatus })
      setRooms(prev => prev.map(r => r.id === roomId ? { ...r, status: newStatus } : r))
    } catch {
      alert('Failed to update room status.')
    }
  }

  if (loading) return <div className="p-6 text-text-secondary">Loading rooms...</div>

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-text-primary mb-1">Room Management</h1>
          <p className="text-sm text-text-secondary">Manage room inventory and status</p>
        </div>
        {canCreate && (
          <div className="flex gap-2">
            <button
              onClick={() => setShowTypeModal(true)}
              className="px-4 py-2 border border-primary text-primary rounded-lg text-sm font-semibold hover:bg-primary hover:text-white transition-colors"
            >
              + Room Type
            </button>
            <div className="w-36">
              <Button onClick={() => setShowAddModal(true)}>+ Add Room</Button>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {!canCreate && (
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">
            <span className="font-semibold">View Only:</span> You don't have permission to add or modify rooms.
          </p>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border">
        <button
          onClick={() => setActiveTab('rooms')}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'rooms'
              ? 'border-primary text-primary'
              : 'border-transparent text-text-secondary hover:text-text-primary'
          }`}
        >
          Rooms ({rooms.length})
        </button>
        <button
          onClick={() => setActiveTab('types')}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'types'
              ? 'border-primary text-primary'
              : 'border-transparent text-text-secondary hover:text-text-primary'
          }`}
        >
          Room Types ({roomTypes.length})
        </button>
      </div>

      {/* Rooms Tab */}
      {activeTab === 'rooms' && (
        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-input-bg text-left">
              <tr>
                <th className="px-4 py-3 font-semibold text-text-primary">Room Number</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Type</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Floor</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Rate/Night</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Status</th>
                {canModify && (
                  <th className="px-4 py-3 text-right font-semibold text-text-primary">Change Status</th>
                )}
              </tr>
            </thead>
            <tbody>
              {rooms.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-text-secondary">
                    No rooms yet. Click <strong>+ Add Room</strong> to get started.
                  </td>
                </tr>
              )}
              {rooms.map((room) => (
                <tr key={room.id} className="border-t border-border hover:bg-gray-50">
                  <td className="px-4 py-3 font-semibold text-text-primary">{room.roomNumber}</td>
                  <td className="px-4 py-3 text-text-secondary">{room.roomTypeDetails?.name ?? '—'}</td>
                  <td className="px-4 py-3 text-text-secondary">{room.floor || '—'}</td>
                  <td className="px-4 py-3 text-text-secondary">
                    {room.roomTypeDetails ? `$${room.roomTypeDetails.pricePerNight}` : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${STATUS_COLORS[room.status] || 'bg-gray-100 text-gray-800'}`}>
                      {STATUS_DISPLAY[room.status] || room.status}
                    </span>
                  </td>
                  {canModify && (
                    <td className="px-4 py-3 text-right">
                      <select
                        value={room.status}
                        onChange={(e) => handleStatusChange(room.id, e.target.value)}
                        className="text-sm border border-border rounded px-2 py-1 text-text-primary"
                      >
                        {Object.entries(STATUS_DISPLAY).map(([val, label]) => (
                          <option key={val} value={val}>{label}</option>
                        ))}
                      </select>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Room Types Tab */}
      {activeTab === 'types' && (
        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-input-bg text-left">
              <tr>
                <th className="px-4 py-3 font-semibold text-text-primary">Name</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Description</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Price/Night</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Capacity</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Amenities</th>
              </tr>
            </thead>
            <tbody>
              {roomTypes.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-text-secondary">
                    No room types yet. Click <strong>+ Room Type</strong> to add one.
                  </td>
                </tr>
              )}
              {roomTypes.map((rt) => (
                <tr key={rt.id} className="border-t border-border hover:bg-gray-50">
                  <td className="px-4 py-3 font-semibold text-text-primary">{rt.name}</td>
                  <td className="px-4 py-3 text-text-secondary max-w-xs truncate">{rt.description || '—'}</td>
                  <td className="px-4 py-3 text-text-secondary">${rt.pricePerNight}</td>
                  <td className="px-4 py-3 text-text-secondary">{rt.capacity} guest{rt.capacity !== 1 ? 's' : ''}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {rt.amenities && rt.amenities.length > 0
                        ? rt.amenities.map((a, i) => (
                            <span key={i} className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs">{a}</span>
                          ))
                        : <span className="text-text-secondary">—</span>
                      }
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Room Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full shadow-2xl">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <h2 className="text-xl font-bold text-text-primary">Add New Room</h2>
              <button onClick={() => { setShowAddModal(false); setFormError('') }}
                className="text-text-secondary hover:text-text-primary text-2xl leading-none">&times;</button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1">Room Number *</label>
                <input
                  value={newRoom.roomNumber}
                  onChange={e => setNewRoom(p => ({ ...p, roomNumber: e.target.value }))}
                  placeholder="e.g. 101"
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1">Room Type *</label>
                <select
                  value={newRoom.roomType}
                  onChange={e => setNewRoom(p => ({ ...p, roomType: e.target.value }))}
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:border-primary"
                >
                  <option value="">Select room type</option>
                  {roomTypes.map(rt => (
                    <option key={rt.id} value={rt.id}>{rt.name} — ${rt.pricePerNight}/night</option>
                  ))}
                </select>
                {roomTypes.length === 0 && (
                  <p className="text-xs text-orange-600 mt-1">
                    No room types found. <button onClick={() => { setShowAddModal(false); setShowTypeModal(true) }} className="underline font-semibold">Create one first →</button>
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1">Floor</label>
                <input
                  value={newRoom.floor}
                  onChange={e => setNewRoom(p => ({ ...p, floor: e.target.value }))}
                  placeholder="e.g. 1"
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1">Status</label>
                <select
                  value={newRoom.status}
                  onChange={e => setNewRoom(p => ({ ...p, status: e.target.value }))}
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:border-primary"
                >
                  {Object.entries(STATUS_DISPLAY).map(([val, label]) => (
                    <option key={val} value={val}>{label}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={newRoom.isActive}
                  onChange={e => setNewRoom(p => ({ ...p, isActive: e.target.checked }))}
                  className="w-4 h-4"
                />
                <label htmlFor="isActive" className="text-sm font-semibold text-text-primary">Active (visible to guests)</label>
              </div>
              {formError && (
                <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{formError}</p>
              )}
              <div className="flex gap-3 pt-2">
                <button onClick={() => { setShowAddModal(false); setFormError('') }}
                  className="flex-1 px-4 py-2.5 border border-border text-text-primary rounded-lg text-sm font-semibold hover:bg-input-bg">
                  Cancel
                </button>
                <button onClick={handleAddRoom} disabled={saving}
                  className="flex-1 px-4 py-2.5 bg-primary text-white rounded-lg text-sm font-semibold hover:opacity-90 disabled:opacity-50">
                  {saving ? 'Saving...' : 'Add Room'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Room Type Modal */}
      {showTypeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full shadow-2xl">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <h2 className="text-xl font-bold text-text-primary">Add Room Type</h2>
              <button onClick={() => { setShowTypeModal(false); setTypeFormError('') }}
                className="text-text-secondary hover:text-text-primary text-2xl leading-none">&times;</button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1">Type Name *</label>
                <input
                  value={newType.name}
                  onChange={e => setNewType(p => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Deluxe King"
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1">Description</label>
                <textarea
                  value={newType.description}
                  onChange={e => setNewType(p => ({ ...p, description: e.target.value }))}
                  placeholder="Short description of the room type..."
                  rows={2}
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:border-primary resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-text-primary mb-1">Price Per Night ($) *</label>
                  <input
                    type="number"
                    min="0"
                    value={newType.pricePerNight}
                    onChange={e => setNewType(p => ({ ...p, pricePerNight: e.target.value }))}
                    placeholder="e.g. 150"
                    className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-text-primary mb-1">Max Guests</label>
                  <select
                    value={newType.capacity}
                    onChange={e => setNewType(p => ({ ...p, capacity: e.target.value }))}
                    className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:border-primary"
                  >
                    {[1, 2, 3, 4, 5, 6].map(n => (
                      <option key={n} value={n}>{n} guest{n > 1 ? 's' : ''}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1">Amenities</label>
                <input
                  value={newType.amenities}
                  onChange={e => setNewType(p => ({ ...p, amenities: e.target.value }))}
                  placeholder="WiFi, TV, AC, Coffee Maker, Mini Bar"
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:border-primary"
                />
                <p className="text-xs text-text-secondary mt-1">Separate each amenity with a comma</p>
              </div>
              {typeFormError && (
                <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{typeFormError}</p>
              )}
              <div className="flex gap-3 pt-2">
                <button onClick={() => { setShowTypeModal(false); setTypeFormError('') }}
                  className="flex-1 px-4 py-2.5 border border-border text-text-primary rounded-lg text-sm font-semibold hover:bg-input-bg">
                  Cancel
                </button>
                <button onClick={handleAddRoomType} disabled={savingType}
                  className="flex-1 px-4 py-2.5 bg-primary text-white rounded-lg text-sm font-semibold hover:opacity-90 disabled:opacity-50">
                  {savingType ? 'Saving...' : 'Create Type'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
