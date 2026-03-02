import { useState } from 'react'
import Input from '../components/Input'
import Select from '../components/Select'
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'
import { canPerformAction } from '../utils/permissions'

export default function Maintenance() {
  const { user } = useAuth()
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    roomNumber: '',
    issueType: 'Plumbing',
    description: '',
    priority: 'Normal',
  })

  const canCreate = canPerformAction('Maintenance', 'CREATE', user?.role)
  const canModify = canPerformAction('Maintenance', 'MODIFY', user?.role)

  const issueTypes = [
    { value: 'Plumbing', label: 'Plumbing' },
    { value: 'Electrical', label: 'Electrical' },
    { value: 'HVAC', label: 'HVAC' },
    { value: 'Furniture', label: 'Furniture' },
    { value: 'Appliances', label: 'Appliances' },
    { value: 'Other', label: 'Other' },
  ]

  const priorities = [
    { value: 'Low', label: 'Low' },
    { value: 'Normal', label: 'Normal' },
    { value: 'High', label: 'High' },
    { value: 'Urgent', label: 'Urgent' },
  ]

  const requests = [
    { id: '1', roomNumber: '101', issueType: 'Plumbing', description: 'Leaking faucet in bathroom', priority: 'High', status: 'In Progress', reportedBy: 'Receptionist', date: '2026-03-02' },
    { id: '2', roomNumber: '205', issueType: 'HVAC', description: 'AC not cooling properly', priority: 'Urgent', status: 'Pending', reportedBy: 'Guest', date: '2026-03-02' },
    { id: '3', roomNumber: '103', issueType: 'Electrical', description: 'Light fixture not working', priority: 'Normal', status: 'Completed', reportedBy: 'Housekeeping', date: '2026-03-01' },
  ]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    alert('Maintenance request submitted!')
    setShowForm(false)
    setFormData({ roomNumber: '', issueType: 'Plumbing', description: '', priority: 'Normal' })
  }

  const getPriorityColor = (priority: string) => {
    if (priority === 'Urgent') return 'bg-red-100 text-red-800'
    if (priority === 'High') return 'bg-orange-100 text-orange-800'
    if (priority === 'Normal') return 'bg-blue-100 text-blue-800'
    return 'bg-gray-100 text-gray-800'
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
          <h1 className="text-2xl font-bold text-text-primary mb-1">Maintenance Requests</h1>
          <p className="text-sm text-text-secondary">
            Track and manage maintenance issues
          </p>
        </div>
        {canCreate && (
          <div className="w-48">
            <Button onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : 'New Request'}
            </Button>
          </div>
        )}
      </div>

      {showForm && canCreate && (
        <div className="rounded-xl border border-border p-6">
          <h2 className="text-lg font-bold text-text-primary mb-4">Submit Maintenance Request</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Room Number *"
                value={formData.roomNumber}
                onChange={(e) => setFormData({...formData, roomNumber: e.target.value})}
                placeholder="e.g., 101"
                required
              />
              <Select
                label="Issue Type *"
                value={formData.issueType}
                onChange={(e) => setFormData({...formData, issueType: e.target.value})}
                options={issueTypes}
              />
              <Select
                label="Priority *"
                value={formData.priority}
                onChange={(e) => setFormData({...formData, priority: e.target.value})}
                options={priorities}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-text-primary mb-2">Description *</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                className="w-full rounded-lg px-4 py-3 border border-border bg-input-bg text-sm font-semibold outline-none focus:border-border-active transition-colors"
                rows={4}
                placeholder="Describe the issue..."
                required
              />
            </div>
            <div className="w-48">
              <Button type="submit">Submit Request</Button>
            </div>
          </form>
        </div>
      )}

      <div className="rounded-xl border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-input-bg text-left">
            <tr>
              <th className="px-4 py-3 font-semibold text-text-primary">Room</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Issue Type</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Description</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Priority</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Status</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Reported By</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Date</th>
              {canModify && <th className="px-4 py-3 text-right font-semibold text-text-primary">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {requests.map((request) => (
              <tr key={request.id} className="border-t border-border">
                <td className="px-4 py-3 font-semibold text-text-primary">{request.roomNumber}</td>
                <td className="px-4 py-3 text-text-secondary">{request.issueType}</td>
                <td className="px-4 py-3 text-text-secondary max-w-xs truncate">{request.description}</td>
                <td className="px-4 py-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getPriorityColor(request.priority)}`}>
                    {request.priority}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(request.status)}`}>
                    {request.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-text-secondary">{request.reportedBy}</td>
                <td className="px-4 py-3 text-text-secondary">{request.date}</td>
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
  )
}
