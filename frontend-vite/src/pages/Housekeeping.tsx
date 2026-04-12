import { useState, useEffect } from 'react'
import Button from '../components/Button'
import HousekeepingModal from '../components/HousekeepingModal'
import { useAuth } from '../context/AuthContext'
import { API } from '../context/AuthContext'
import { canPerformAction } from '../utils/permissions'

interface HousekeepingTask {
  id: string
  requestNumber: string
  roomDetails: { roomNumber: string } | null
  details: { services?: string[]; notes?: string }
  urgency: string
  status: string
  createdAt: string
}

interface Room {
  id: string
  roomNumber: string
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  in_progress: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-gray-100 text-gray-600',
}

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending',
  in_progress: 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

const URGENCY_COLORS: Record<string, string> = {
  low: 'text-text-secondary',
  normal: 'text-blue-600',
  high: 'text-orange-600',
  urgent: 'text-red-600',
}

export default function Housekeeping() {
  const { user } = useAuth()
  const [filter, setFilter] = useState('all')
  const [tasks, setTasks] = useState<HousekeepingTask[]>([])
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const canCreate = canPerformAction('Housekeeping', 'CREATE', user?.role)
  const canModify = canPerformAction('Housekeeping', 'MODIFY', user?.role)

  const fetchTasks = async () => {
    try {
      const res = await API.get('/services/?service_type=housekeeping')
      const data = Array.isArray(res.data) ? res.data : (res.data.results || [])
      setTasks(data)
    } catch (err) {
      console.error('Failed to load housekeeping tasks:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTasks()
    API.get('/rooms/').then(res => {
      const data = Array.isArray(res.data) ? res.data : (res.data.results || res.data.data || [])
      setRooms(data)
    }).catch(console.error)
  }, [])

  const handleAssign = () => {
    if (rooms.length > 0) setSelectedRoom(rooms[0])
    setModalOpen(true)
  }

  const handleModalSubmit = async (request: any) => {
    const room = rooms.find(r => r.roomNumber === request.roomNumber)
    if (!room) { alert('Room not found.'); return }
    try {
      await API.post('/services/', {
        room: room.id,
        service_type: 'housekeeping',
        urgency: request.urgency,
        details: { services: request.services, notes: request.notes },
      })
      fetchTasks()
    } catch (err) {
      console.error('Failed to create housekeeping task:', err)
      alert('Failed to create task.')
    }
  }

  const handleStatusUpdate = async (taskId: string, newStatus: string) => {
    setUpdatingId(taskId)
    try {
      await API.patch(`/services/${taskId}/`, { status: newStatus })
      fetchTasks()
    } catch (err) {
      console.error('Failed to update status:', err)
    } finally {
      setUpdatingId(null)
    }
  }

  const filtered = filter === 'all' ? tasks : tasks.filter(t => t.status === filter.replace('-', '_'))

  const count = (s: string) => tasks.filter(t => t.status === s).length

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-text-primary mb-1">Housekeeping</h1>
          <p className="text-sm text-text-secondary">Manage room cleaning tasks</p>
        </div>
        {canCreate && (
          <div className="w-48">
            <Button onClick={handleAssign}>Assign Task</Button>
          </div>
        )}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="rounded-xl border border-border p-4">
          <p className="text-sm text-text-secondary mb-1">Total Tasks</p>
          <p className="text-2xl font-bold text-text-primary">{tasks.length}</p>
        </div>
        <div className="rounded-xl border border-border p-4">
          <p className="text-sm text-text-secondary mb-1">Pending</p>
          <p className="text-2xl font-bold text-yellow-600">{count('pending')}</p>
        </div>
        <div className="rounded-xl border border-border p-4">
          <p className="text-sm text-text-secondary mb-1">In Progress</p>
          <p className="text-2xl font-bold text-blue-600">{count('in_progress')}</p>
        </div>
        <div className="rounded-xl border border-border p-4">
          <p className="text-sm text-text-secondary mb-1">Completed</p>
          <p className="text-2xl font-bold text-green-600">{count('completed')}</p>
        </div>
      </div>

      <div className="rounded-xl border border-border p-6">
        {/* Filter tabs */}
        <div className="flex flex-wrap gap-3 mb-6">
          {[
            { value: 'all', label: 'All' },
            { value: 'pending', label: 'Pending' },
            { value: 'in-progress', label: 'In Progress' },
            { value: 'completed', label: 'Completed' },
          ].map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                filter === value ? 'bg-primary text-white' : 'bg-input-bg text-text-primary hover:bg-gray-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Room picker shown above modal trigger when creating */}
        {canCreate && modalOpen && (
          <div className="mb-4">
            <label className="block text-sm font-medium text-text-primary mb-1">Select Room</label>
            <select
              value={selectedRoom?.id || ''}
              onChange={e => {
                const r = rooms.find(r => r.id === e.target.value)
                if (r) setSelectedRoom(r)
              }}
              className="px-3 py-2 border border-border rounded-lg text-sm"
            >
              {rooms.map(r => (
                <option key={r.id} value={r.id}>Room {r.roomNumber}</option>
              ))}
            </select>
          </div>
        )}

        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-input-bg text-left">
              <tr>
                <th className="px-4 py-3 font-semibold text-text-primary">Ref</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Room</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Services</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Urgency</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Date</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Status</th>
                {canModify && <th className="px-4 py-3 text-right font-semibold text-text-primary">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-text-secondary">Loading...</td></tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-text-secondary">No housekeeping tasks found.</td></tr>
              )}
              {filtered.map(task => (
                <tr key={task.id} className="border-t border-border hover:bg-gray-50">
                  <td className="px-4 py-3 text-xs font-semibold text-primary">{task.requestNumber}</td>
                  <td className="px-4 py-3 font-semibold text-text-primary">
                    {task.roomDetails?.roomNumber || '—'}
                  </td>
                  <td className="px-4 py-3 text-text-secondary max-w-xs">
                    {task.details?.services?.join(', ') || task.details?.notes || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`font-semibold capitalize ${URGENCY_COLORS[task.urgency] || ''}`}>
                      {task.urgency}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-text-secondary">
                    {task.createdAt ? new Date(task.createdAt).toLocaleDateString() : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${STATUS_COLORS[task.status] || ''}`}>
                      {STATUS_LABELS[task.status] || task.status}
                    </span>
                  </td>
                  {canModify && (
                    <td className="px-4 py-3 text-right">
                      {task.status === 'pending' && (
                        <button
                          onClick={() => handleStatusUpdate(task.id, 'in_progress')}
                          disabled={updatingId === task.id}
                          className="text-blue-600 hover:underline text-xs font-medium mr-3"
                        >
                          Start
                        </button>
                      )}
                      {task.status === 'in_progress' && (
                        <button
                          onClick={() => handleStatusUpdate(task.id, 'completed')}
                          disabled={updatingId === task.id}
                          className="text-green-600 hover:underline text-xs font-medium"
                        >
                          Complete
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

      {/* Modal */}
      <HousekeepingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        roomNumber={selectedRoom?.roomNumber || ''}
        onSubmit={handleModalSubmit}
      />
    </div>
  )
}
