import { useState } from 'react'
import Input from '../components/Input'
import Select from '../components/Select'
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'
import { canPerformAction } from '../utils/permissions'

export default function Employees() {
  const { user } = useAuth()
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    position: 'Receptionist',
    department: 'Front Desk',
  })

  const canCreate = canPerformAction('Employees', 'CREATE', user?.role)
  const canModify = canPerformAction('Employees', 'MODIFY', user?.role)
  const canDelete = canPerformAction('Employees', 'DELETE', user?.role)

  const positions = [
    { value: 'Receptionist', label: 'Receptionist' },
    { value: 'Manager', label: 'Manager' },
    { value: 'Accountant', label: 'Accountant' },
    { value: 'Housekeeper', label: 'Housekeeper' },
    { value: 'Maintenance', label: 'Maintenance Staff' },
    { value: 'Chef', label: 'Chef' },
  ]

  const departments = [
    { value: 'Front Desk', label: 'Front Desk' },
    { value: 'Housekeeping', label: 'Housekeeping' },
    { value: 'Maintenance', label: 'Maintenance' },
    { value: 'Food & Beverage', label: 'Food & Beverage' },
    { value: 'Management', label: 'Management' },
    { value: 'Accounting', label: 'Accounting' },
  ]

  const employees = [
    { id: '1', name: 'Maria Garcia', email: 'maria@hotel.com', phone: '555-0101', position: 'Receptionist', department: 'Front Desk', status: 'Active' },
    { id: '2', name: 'John Smith', email: 'john@hotel.com', phone: '555-0102', position: 'Housekeeper', department: 'Housekeeping', status: 'Active' },
    { id: '3', name: 'Sarah Johnson', email: 'sarah@hotel.com', phone: '555-0103', position: 'Manager', department: 'Management', status: 'Active' },
    { id: '4', name: 'Mike Brown', email: 'mike@hotel.com', phone: '555-0104', position: 'Maintenance', department: 'Maintenance', status: 'On Leave' },
  ]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    alert('Employee added successfully!')
    setShowForm(false)
    setFormData({ firstName: '', lastName: '', email: '', phone: '', position: 'Receptionist', department: 'Front Desk' })
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-text-primary mb-1">Employee Management</h1>
          <p className="text-sm text-text-secondary">
            Manage hotel staff and their information
          </p>
        </div>
        {canCreate && (
          <div className="w-48">
            <Button onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : 'Add Employee'}
            </Button>
          </div>
        )}
      </div>

      {!canCreate && (
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">
            <span className="font-semibold">View Only:</span> You don't have permission to manage employees.
          </p>
        </div>
      )}

      {showForm && canCreate && (
        <div className="rounded-xl border border-border p-6">
          <h2 className="text-lg font-bold text-text-primary mb-4">Add New Employee</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="First Name *"
                value={formData.firstName}
                onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                placeholder="Enter first name"
                required
              />
              <Input
                label="Last Name *"
                value={formData.lastName}
                onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                placeholder="Enter last name"
                required
              />
              <Input
                label="Email *"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                placeholder="employee@hotel.com"
                required
              />
              <Input
                label="Phone *"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                placeholder="555-0000"
                required
              />
              <Select
                label="Position *"
                value={formData.position}
                onChange={(e) => setFormData({...formData, position: e.target.value})}
                options={positions}
              />
              <Select
                label="Department *"
                value={formData.department}
                onChange={(e) => setFormData({...formData, department: e.target.value})}
                options={departments}
              />
            </div>
            <div className="w-48">
              <Button type="submit">Add Employee</Button>
            </div>
          </form>
        </div>
      )}

      <div className="rounded-xl border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-input-bg text-left">
            <tr>
              <th className="px-4 py-3 font-semibold text-text-primary">Name</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Email</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Phone</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Position</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Department</th>
              <th className="px-4 py-3 font-semibold text-text-primary">Status</th>
              {(canModify || canDelete) && <th className="px-4 py-3 text-right font-semibold text-text-primary">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {employees.map((employee) => (
              <tr key={employee.id} className="border-t border-border">
                <td className="px-4 py-3 font-semibold text-text-primary">{employee.name}</td>
                <td className="px-4 py-3 text-text-secondary">{employee.email}</td>
                <td className="px-4 py-3 text-text-secondary">{employee.phone}</td>
                <td className="px-4 py-3 text-text-secondary">{employee.position}</td>
                <td className="px-4 py-3 text-text-secondary">{employee.department}</td>
                <td className="px-4 py-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    employee.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {employee.status}
                  </span>
                </td>
                {(canModify || canDelete) && (
                  <td className="px-4 py-3 text-right">
                    {canModify && (
                      <button className="text-primary hover:underline mr-3 text-sm font-medium">Edit</button>
                    )}
                    {canDelete && (
                      <button className="text-red-600 hover:underline text-sm font-medium">Remove</button>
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
