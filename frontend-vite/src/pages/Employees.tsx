import { useState, useEffect } from 'react'
import Input from '../components/Input'
import Select from '../components/Select'
import Button from '../components/Button'
import { useAuth, API } from '../context/AuthContext'
import { canPerformAction } from '../utils/permissions'

interface Employee {
  id: string
  name: string
  email: string
  phone: string
  position: string
  department: string
  status: string
}

interface Position {
  id: string
  name: string
}

export default function Employees() {
  const { user } = useAuth()
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  
  // Data State
  const [employees, setEmployees] = useState<Employee[]>([])
  const [positionOptions, setPositionOptions] = useState<{value: string, label: string}[]>([])

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    position: '', // Stores ID now
    department: 'Front Desk', // Department is not yet dynamic in backend logic shown, maybe safe to keep static or ignore
  })

  // Permissions
  const canCreate = canPerformAction('Employees', 'CREATE', user?.role)
  const canModify = canPerformAction('Employees', 'MODIFY', user?.role)
  const canDelete = canPerformAction('Employees', 'DELETE', user?.role)

  // Fetch Data on Load
  useEffect(() => {
    fetchEmployees()
    fetchPositions()
  }, [])

  const fetchEmployees = async () => {
    try {
      const response = await API.get('/staff/')
      // Map Response to Table Format
      // Backend returns Standardized Response wrapping list
      // Payload structure: { data: [ ... ], success: true }
      const staffList = response.data.data || []
      
      const mappedEmployees = staffList.map((staff: any) => ({
        id: staff.id,
        name: `${staff.firstName} ${staff.lastName}`,
        email: staff.email,
        phone: staff.profile?.phoneNumber || 'N/A',
        position: staff.profile?.position?.name || 'Unassigned',
        department: 'General', // Backend doesn't have department yet
        status: staff.status === 'ACTIVE' ? 'Active' : 'Inactive'
      }))
      setEmployees(mappedEmployees)
    } catch (error) {
      console.error("Failed to fetch employees", error)
    }
  }

  const fetchPositions = async () => {
    try {
      const response = await API.get('/positions/')
      
      let positionsData: any[] = []
      
      // Strict check for different response formats
      if (Array.isArray(response.data)) {
        positionsData = response.data
      } else if (response.data && Array.isArray(response.data.data)) {
        positionsData = response.data.data
      } else if (response.data && Array.isArray(response.data.results)) {
        positionsData = response.data.results
      }

      console.log("Positions Raw:", positionsData)

      const options = positionsData.map((pos: any) => ({
        value: pos.id || pos.value, // Handle both formats
        label: pos.name || pos.label
      })).filter(opt => opt.value && opt.label) // Filter out invalid items

      console.log("Positions Options:", options)
      setPositionOptions(options)
      
      // Set default
      if (options.length > 0) {
        setFormData(prev => ({ ...prev, position: options[0].value }))
      }
    } catch (error: any) {
      console.error("Failed to fetch positions", error)
      if (error.response?.status === 401) {
        alert("Session expired. Please log in again to view positions.")
      }
    }
  }

  const handleStatusToggle = async (id: string, currentStatus: string) => {
    if (!canModify) {
      alert("You don't have permission to modify status.")
      return
    }

    const newStatus = currentStatus === 'Active' ? 'INACTIVE' : 'ACTIVE'
    
    try {
      await API.patch(`/staff/${id}/`, { status: newStatus })
      // Update local state smoothly
      setEmployees(prev => prev.map(emp => 
        emp.id === id 
        ? { ...emp, status: newStatus === 'ACTIVE' ? 'Active' : 'Inactive' }
        : emp
      ))
    } catch (error) {
      console.error("Failed to update status", error)
      alert("Failed to update status")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Construct Payload for StaffCreateSerializer
      const payload = {
        user: {
          first_name: formData.firstName,
          last_name: formData.lastName,
          email: formData.email,
          password: formData.password || "Hotel123!" // Fallback if somehow empty, though required
        },
        profile: {
          position_id: formData.position,
          phone_number: formData.phone
        },
        schedules: [] // Required by backend
      }

      await API.post('/users/', payload) // UserCreateView endpoint
      
      alert(`Employee added successfully!\n\nEmail: ${formData.email}\nPassword: ${formData.password}`)
      setShowForm(false)
      fetchEmployees() // Refresh list
      
      // Reset Form
      setFormData({ 
        firstName: '', lastName: '', email: '', phone: '', password: '',
        position: positionOptions[0]?.value || '', 
        department: 'Front Desk' 
      })
      
    } catch (error: any) {
      console.error("Create failed", error)
      const msg = error.response?.data?.message || "Failed to create employee"
      alert(msg)
    } finally {
      setLoading(false)
    }
  }

  const departments = [
    { value: 'Front Desk', label: 'Front Desk' },
    { value: 'Housekeeping', label: 'Housekeeping' },
    { value: 'Maintenance', label: 'Maintenance' },
    { value: 'Food & Beverage', label: 'Food & Beverage' },
    { value: 'Management', label: 'Management' },
    { value: 'Accounting', label: 'Accounting' },
  ]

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
                label="Password *"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                placeholder="Create a password"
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
                options={positionOptions}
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
                  <button 
                    onClick={() => handleStatusToggle(employee.id, employee.status)}
                    disabled={!canModify}
                    title={canModify ? "Click to toggle status" : "View only"}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                      employee.status === 'Active' 
                        ? 'bg-green-100 text-green-800 hover:bg-green-200' 
                        : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                    } ${canModify ? 'cursor-pointer' : 'cursor-default'}`}
                  >
                    {employee.status}
                  </button>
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
