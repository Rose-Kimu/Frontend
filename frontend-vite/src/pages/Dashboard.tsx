import { FaBed, FaMoneyBillWave, FaUsers, FaChartLine } from 'react-icons/fa'

const StatCard = ({ label, value, icon: Icon, color }: { label: string; value: string | number; icon: any; color: string }) => (
  <div className="rounded-xl border border-border p-6">
    <div className="flex items-center justify-between mb-2">
      <p className="text-sm text-text-secondary font-medium">{label}</p>
      <Icon className={`text-2xl ${color}`} />
    </div>
    <p className="text-3xl font-bold text-text-primary">{value}</p>
  </div>
)

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary mb-1">Dashboard Overview</h1>
        <p className="text-sm text-text-secondary">
          Monitor your hotel operations at a glance.
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Rooms" value={50} icon={FaBed} color="text-primary" />
        <StatCard label="Occupied" value={32} icon={FaUsers} color="text-green-500" />
        <StatCard label="Daily Revenue" value="$2,450" icon={FaMoneyBillWave} color="text-yellow-500" />
        <StatCard label="Occupancy Rate" value="64%" icon={FaChartLine} color="text-purple-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-border p-6">
          <h2 className="text-lg font-bold text-text-primary mb-4">Recent Check-ins</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center border-b border-border pb-3">
              <div>
                <p className="font-semibold text-text-primary">John Doe</p>
                <p className="text-sm text-text-secondary">Room 101</p>
              </div>
              <span className="text-sm text-text-secondary">2 hours ago</span>
            </div>
            <div className="flex justify-between items-center border-b border-border pb-3">
              <div>
                <p className="font-semibold text-text-primary">Jane Smith</p>
                <p className="text-sm text-text-secondary">Room 205</p>
              </div>
              <span className="text-sm text-text-secondary">4 hours ago</span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border p-6">
          <h2 className="text-lg font-bold text-text-primary mb-4">Room Status Overview</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-text-primary">Available</span>
              <span className="font-semibold text-green-600">15</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-text-primary">Occupied</span>
              <span className="font-semibold text-primary">32</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-text-primary">Reserved</span>
              <span className="font-semibold text-yellow-600">2</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-text-primary">Under Cleaning</span>
              <span className="font-semibold text-orange-600">1</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
