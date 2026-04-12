import { useEffect, useState } from 'react'
import { FaBed, FaMoneyBillWave, FaUsers, FaChartLine, FaClock, FaCheckCircle } from 'react-icons/fa'
import { API } from '../context/AuthContext'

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
  const [stats, setStats] = useState<any>(null)
  const [recentBookings, setRecentBookings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [analyticsRes, bookingsRes] = await Promise.all([
          API.get('/analytics/dashboard/'),
          API.get('/bookings/'),
        ])
        setStats(analyticsRes.data.data)
        const bookingList = Array.isArray(bookingsRes.data)
          ? bookingsRes.data
          : (bookingsRes.data.results || bookingsRes.data.data || [])
        setRecentBookings(
          bookingList.filter((b: any) => b.status === 'checked_in').slice(0, 5)
        )
      } catch (err) {
        console.error('Dashboard fetch error:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-text-secondary">Loading dashboard...</p>
      </div>
    )
  }

  const occupancy = stats?.occupancy ?? {}
  const bookings = stats?.bookings ?? {}
  const revenue = stats?.revenue ?? {}

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary mb-1">Dashboard Overview</h1>
        <p className="text-sm text-text-secondary">Monitor your hotel operations at a glance.</p>
      </div>

      {/* Top stat cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Rooms" value={occupancy.total ?? '—'} icon={FaBed} color="text-primary" />
        <StatCard label="Occupied Now" value={occupancy.occupied ?? '—'} icon={FaUsers} color="text-green-500" />
        <StatCard label="Today's Revenue" value={`$${(revenue.today ?? 0).toLocaleString()}`} icon={FaMoneyBillWave} color="text-yellow-500" />
        <StatCard label="Occupancy Rate" value={`${occupancy.occupancy_rate ?? 0}%`} icon={FaChartLine} color="text-purple-500" />
      </div>

      {/* Second row: today activity */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard label="Pending Approvals" value={bookings.pending ?? '—'} icon={FaClock} color="text-yellow-500" />
        <StatCard label="Today's Check-ins" value={bookings.todays_checkins ?? '—'} icon={FaCheckCircle} color="text-blue-500" />
        <StatCard label="Today's Check-outs" value={bookings.todays_checkouts ?? '—'} icon={FaCheckCircle} color="text-orange-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent check-ins */}
        <div className="rounded-xl border border-border p-6">
          <h2 className="text-lg font-bold text-text-primary mb-4">Current Guests (Checked In)</h2>
          {recentBookings.length === 0 ? (
            <p className="text-sm text-text-secondary">No active check-ins.</p>
          ) : (
            <div className="space-y-3">
              {recentBookings.map((booking: any) => (
                <div key={booking.id} className="flex justify-between items-center border-b border-border pb-3">
                  <div>
                    <p className="font-semibold text-text-primary">
                      {booking.guestInfo?.name || 'Guest'}
                    </p>
                    <p className="text-sm text-text-secondary">
                      Room {booking.roomDetails?.roomNumber || '—'}
                    </p>
                  </div>
                  <span className="text-sm text-text-secondary">{booking.checkInDate}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Room status breakdown */}
        <div className="rounded-xl border border-border p-6">
          <h2 className="text-lg font-bold text-text-primary mb-4">Room Status Overview</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-text-primary">Available (Active, Unoccupied)</span>
              <span className="font-semibold text-green-600">{occupancy.available ?? '—'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-text-primary">Occupied (Checked In)</span>
              <span className="font-semibold text-primary">{occupancy.occupied ?? '—'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-text-primary">Awaiting Check-in (Approved)</span>
              <span className="font-semibold text-yellow-600">{bookings.approved ?? '—'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-text-primary">Under Maintenance</span>
              <span className="font-semibold text-orange-600">{occupancy.under_maintenance ?? '—'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-text-primary">Inactive</span>
              <span className="font-semibold text-gray-500">{occupancy.inactive ?? '—'}</span>
            </div>
          </div>

          {/* Revenue summary */}
          <div className="mt-6 pt-4 border-t border-border">
            <h3 className="text-sm font-semibold text-text-primary mb-3">Revenue Summary</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">This Week</span>
                <span className="font-semibold text-text-primary">${(revenue.week ?? 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">This Month</span>
                <span className="font-semibold text-text-primary">${(revenue.month ?? 0).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
