import { useEffect, useState } from 'react'
import { FaBed, FaMoneyBillWave, FaUsers, FaChartLine } from 'react-icons/fa'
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
  const [rooms, setRooms] = useState<any[]>([])
  const [recentBookings, setRecentBookings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [analyticsRes, roomsRes, bookingsRes] = await Promise.all([
          API.get('/analytics/dashboard/'),
          API.get('/rooms/'),
          API.get('/bookings/'),
        ])
        setStats(analyticsRes.data.data)
        const roomList = Array.isArray(roomsRes.data) ? roomsRes.data : (roomsRes.data.results || roomsRes.data.data || [])
        setRooms(roomList)
        const bookingList = Array.isArray(bookingsRes.data) ? bookingsRes.data : (bookingsRes.data.results || bookingsRes.data.data || [])
        const checkedIn = bookingList.filter((b: any) => b.status === 'checked_in')
        setRecentBookings(checkedIn.slice(0, 5))
      } catch (err) {
        console.error('Dashboard fetch error:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const available = rooms.filter(r => r.status === 'available').length
  const occupied = rooms.filter(r => r.status === 'occupied').length
  const reserved = rooms.filter(r => r.status === 'reserved').length
  const cleaning = rooms.filter(r => r.status === 'under_cleaning').length
  const total = rooms.length || (stats?.occupancy?.total ?? 0)
  const occupancyRate = total > 0 ? Math.round((occupied / total) * 100) : (stats?.occupancy?.occupied ?? 0)
  const dailyRevenue = stats?.revenue?.today ?? 0

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-text-secondary">Loading dashboard...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary mb-1">Dashboard Overview</h1>
        <p className="text-sm text-text-secondary">
          Monitor your hotel operations at a glance.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Rooms" value={total} icon={FaBed} color="text-primary" />
        <StatCard label="Occupied" value={occupied} icon={FaUsers} color="text-green-500" />
        <StatCard label="Daily Revenue" value={`$${dailyRevenue.toLocaleString()}`} icon={FaMoneyBillWave} color="text-yellow-500" />
        <StatCard label="Occupancy Rate" value={`${occupancyRate}%`} icon={FaChartLine} color="text-purple-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-border p-6">
          <h2 className="text-lg font-bold text-text-primary mb-4">Recent Check-ins</h2>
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

        <div className="rounded-xl border border-border p-6">
          <h2 className="text-lg font-bold text-text-primary mb-4">Room Status Overview</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-text-primary">Available</span>
              <span className="font-semibold text-green-600">{rooms.length > 0 ? available : (stats?.occupancy?.available ?? '—')}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-text-primary">Occupied</span>
              <span className="font-semibold text-primary">{rooms.length > 0 ? occupied : (stats?.occupancy?.occupied ?? '—')}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-text-primary">Reserved</span>
              <span className="font-semibold text-yellow-600">{reserved}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-text-primary">Under Cleaning</span>
              <span className="font-semibold text-orange-600">{cleaning}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
