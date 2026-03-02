import { useState } from 'react'
import Button from '../components/Button'
import Select from '../components/Select'
import { useAuth } from '../context/AuthContext'
import { canPerformAction } from '../utils/permissions'

export default function Housekeeping() {
  const { user } = useAuth()
  const [filter, setFilter] = useState('all')

  const canCreate = canPerformAction('Housekeeping', 'CREATE', user?.role)
  const canModify = canPerformAction('Housekeeping', 'MODIFY', user?.role)

  const tasks = [
    { id: '1', roomNumber: '101', task: 'Deep Cleaning', assignedTo: 'Maria Garcia', status: 'In Progress', priority: 'High', dueTime: '10:00 AM' },
    { id: '2', roomNumber: '102', task: 'Standard Cleaning', assignedTo: 'John Smith', status: 'Pending', priority: 'Normal', dueTime: '11:00 AM' },
    { id: '3', roomNumber: '103', task: 'Linen Change', assignedTo: 'Maria Garcia', status: 'Completed', priority: 'Normal', dueTime: '09:00 AM' },
    { id: '4', roomNumber: '104', task: 'Deep Cleaning', assignedTo: 'Sarah Johnson', status: 'Pending', priority: 'High', dueTime: '10:30 AM' },
  ]

  const filteredTasks = filter === 'all' ? tasks : tasks.filter(task => task.status.toLowerCase().replace(' ', '-') === filter)

  const getPriorityColor = (priority: string) => {
    return priority === 'High' ? 'text-red-600' : 'text-text-secondary'
  }

  const getStatusColor = (status: string) => {
    if (status === 'Completed') return 'bg-green-100 text-green-800'
    if (status === 'In Progress') return 'bg-blue-100 text-blue-800'
    return 'bg-yellow-100 text-yellow-800'
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-text-primary mb-1">Housekeeping</h1>
          <p className="text-sm text-text-secondary">
            Manage room cleaning and maintenance tasks
          </p>
        </div>
        {canCreate && (
          <div className="w-48">
            <Button>Assign Task</Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="rounded-xl border border-border p-4">
          <p className="text-sm text-text-secondary mb-1">Total Tasks</p>
          <p className="text-2xl font-bold text-text-primary">{tasks.length}</p>
        </div>
        <div className="rounded-xl border border-border p-4">
          <p className="text-sm text-text-secondary mb-1">Pending</p>
          <p className="text-2xl font-bold text-yellow-600">{tasks.filter(t => t.status === 'Pending').length}</p>
        </div>
        <div className="rounded-xl border border-border p-4">
          <p className="text-sm text-text-secondary mb-1">In Progress</p>
          <p className="text-2xl font-bold text-blue-600">{tasks.filter(t => t.status === 'In Progress').length}</p>
        </div>
        <div className="rounded-xl border border-border p-4">
          <p className="text-sm text-text-secondary mb-1">Completed</p>
          <p className="text-2xl font-bold text-green-600">{tasks.filter(t => t.status === 'Completed').length}</p>
        </div>
      </div>

      <div className="rounded-xl border border-border p-6">
        <div className="flex flex-wrap gap-3 mb-6">
          {['all', 'pending', 'in-progress', 'completed'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors capitalize ${
                filter === status
                  ? 'bg-primary text-white'
                  : 'bg-input-bg text-text-primary hover:bg-gray-200'
              }`}
            >
              {status.replace('-', ' ')}
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-input-bg text-left">
              <tr>
                <th className="px-4 py-3 font-semibold text-text-primary">Room</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Task</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Assigned To</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Priority</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Due Time</th>
                <th className="px-4 py-3 font-semibold text-text-primary">Status</th>
                {canModify && <th className="px-4 py-3 text-right font-semibold text-text-primary">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map((task) => (
                <tr key={task.id} className="border-t border-border">
                  <td className="px-4 py-3 font-semibold text-text-primary">{task.roomNumber}</td>
                  <td className="px-4 py-3 text-text-secondary">{task.task}</td>
                  <td className="px-4 py-3 text-text-secondary">{task.assignedTo}</td>
                  <td className="px-4 py-3">
                    <span className={`font-semibold ${getPriorityColor(task.priority)}`}>
                      {task.priority}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-text-secondary">{task.dueTime}</td>
                  <td className="px-4 py-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(task.status)}`}>
                      {task.status}
                    </span>
                  </td>
                  {canModify && (
                    <td className="px-4 py-3 text-right">
                      <button className="text-primary hover:underline text-sm font-medium">Update</button>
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
