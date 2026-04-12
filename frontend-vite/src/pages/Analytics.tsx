import { useEffect, useState } from 'react'
import { FaArrowUp, FaArrowDown } from 'react-icons/fa'
import { Chart as ChartJS, ArcElement, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler } from 'chart.js'
import { Doughnut, Line, Bar } from 'react-chartjs-2'
import { API } from '../context/AuthContext'

ChartJS.register(ArcElement, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler)

export default function Analytics() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    API.get('/analytics/kpis/')
      .then(res => setData(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-text-secondary">Loading analytics...</p>
      </div>
    )
  }

  const occupancy = data?.occupancy ?? {}
  const kpis = data?.kpis ?? {}
  const revenueChart = data?.revenue_chart ?? { labels: [], booking_revenue: [], membership_revenue: [] }
  const peakUsage = data?.peak_usage ?? { labels: [], facilities: {}, has_data: false }

  const occupancyRate = occupancy.occupancy_rate ?? 0
  const revenueChange = kpis.monthly_revenue_change

  const stats = [
    {
      label: 'Occupancy Rate',
      value: `${occupancyRate}%`,
      change: revenueChange !== null && revenueChange !== undefined ? `${revenueChange > 0 ? '+' : ''}${revenueChange}%` : 'No prior data',
      trend: revenueChange !== null && revenueChange !== undefined ? (revenueChange >= 0 ? 'up' : 'down') : 'neutral',
      period: 'vs last month',
    },
    {
      label: 'Avg. Daily Rate (ADR)',
      value: `$${kpis.adr?.toLocaleString() ?? '—'}`,
      change: null,
      trend: 'neutral',
      period: 'per room per night',
    },
    {
      label: 'Monthly Revenue',
      value: `$${(kpis.monthly_revenue ?? 0).toLocaleString()}`,
      change: revenueChange !== null && revenueChange !== undefined ? `${revenueChange > 0 ? '+' : ''}${revenueChange}%` : 'No prior data',
      trend: revenueChange !== null && revenueChange !== undefined ? (revenueChange >= 0 ? 'up' : 'down') : 'neutral',
      period: 'vs last month',
    },
  ]

  // Doughnut: occupancy
  const occupancyChartData = {
    labels: [
      `Occupied (${occupancy.occupied ?? 0} Rooms)`,
      `Available (${occupancy.available ?? 0} Rooms)`,
    ],
    datasets: [{
      data: [occupancy.occupied ?? 0, occupancy.available ?? 0],
      backgroundColor: ['#2663EB', '#E4E4E4'],
      borderWidth: 0,
    }],
  }

  // Bar: 6-month revenue
  const revenueBarData = {
    labels: revenueChart.labels,
    datasets: [
      {
        label: 'Room Revenue',
        data: revenueChart.booking_revenue,
        backgroundColor: '#2663EB',
      },
      {
        label: 'Membership Revenue',
        data: revenueChart.membership_revenue,
        backgroundColor: '#93B4FF',
      },
    ],
  }

  // Line: facility peak usage
  const facilityNames = Object.keys(peakUsage.facilities)
  const lineColors = ['#5187FF', '#93B4FF', '#34D399', '#F59E0B']
  const peakLineData = {
    labels: peakUsage.labels,
    datasets: facilityNames.map((name, i) => ({
      label: name,
      data: peakUsage.facilities[name],
      borderColor: lineColors[i % lineColors.length],
      backgroundColor: lineColors[i % lineColors.length] + '1A',
      fill: true,
      tension: 0.4,
    })),
  }

  const chartOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
  }

  const barOpts = {
    ...chartOpts,
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: '#F0F0F0' },
        ticks: { callback: (v: any) => `$${v}` },
      },
      x: { grid: { display: false } },
    },
  }

  const lineOpts = {
    ...chartOpts,
    scales: {
      y: { beginAtZero: true, grid: { color: '#F0F0F0' } },
      x: { grid: { display: false } },
    },
  }

  const donutOpts = {
    ...chartOpts,
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: (ctx: any) => `${ctx.label}: ${ctx.parsed}` } },
    },
    cutout: '70%',
  }

  const bottomMetrics = [
    { label: 'Avg. Stay Duration', value: kpis.avg_stay_nights ? `${kpis.avg_stay_nights} Days` : '—' },
    { label: 'RevPAR', value: kpis.revpar ? `$${kpis.revpar}` : '—' },
    { label: 'Maintenance Rooms', value: kpis.maintenance_rooms ?? '—' },
    { label: 'Active Memberships', value: kpis.active_memberships ?? '—' },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-text-primary mb-2">Strategic Analytics</h1>
          <p className="text-sm text-text-secondary">Comprehensive performance overview — live data</p>
        </div>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className="rounded-xl border border-border p-6 bg-white hover:shadow-lg transition-shadow">
            <p className="text-sm text-text-secondary font-medium mb-4">{stat.label}</p>
            <p className="text-4xl font-bold text-text-primary mb-3">{stat.value}</p>
            <div className="flex items-center gap-2">
              {stat.trend === 'up' && <FaArrowUp size={12} className="text-green-600" />}
              {stat.trend === 'down' && <FaArrowDown size={12} className="text-red-600" />}
              {stat.change && (
                <span className={`text-sm font-semibold ${
                  stat.trend === 'up' ? 'text-green-600' :
                  stat.trend === 'down' ? 'text-red-600' : 'text-text-secondary'
                }`}>
                  {stat.change}
                </span>
              )}
              <span className="text-sm text-text-secondary">{stat.period}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Occupancy + Peak Usage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Doughnut */}
        <div className="rounded-xl border border-border p-6 bg-white">
          <h2 className="text-lg font-bold text-text-primary mb-1">Current Occupancy</h2>
          <p className="text-sm text-text-secondary mb-6">Real-time room status vs. total capacity</p>
          <div className="flex items-center justify-center mb-6 relative">
            <div className="w-64 h-64">
              <Doughnut data={occupancyChartData} options={donutOpts} />
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-5xl font-bold text-text-primary">{occupancyRate}%</span>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-primary"></div>
                <span className="text-sm text-text-secondary">Occupied ({occupancy.occupied ?? 0} Rooms)</span>
              </div>
              <span className="text-sm font-semibold text-text-primary">{occupancyRate}%</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-gray-200"></div>
                <span className="text-sm text-text-secondary">Available ({occupancy.available ?? 0} Rooms)</span>
              </div>
              <span className="text-sm font-semibold text-text-primary">{100 - occupancyRate}%</span>
            </div>
          </div>
        </div>

        {/* Peak Facility Usage */}
        <div className="rounded-xl border border-border p-6 bg-white">
          <h2 className="text-lg font-bold text-text-primary mb-1">Peak Facility Usage</h2>
          <p className="text-sm text-text-secondary mb-6">Member check-ins per hour by facility</p>
          {peakUsage.has_data ? (
            <>
              <div className="h-64">
                <Line data={peakLineData} options={lineOpts} />
              </div>
              <div className="flex flex-wrap items-center gap-4 mt-4">
                {facilityNames.map((name, i) => (
                  <div key={name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: lineColors[i % lineColors.length] }}></div>
                    <span className="text-sm text-text-secondary">{name}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-center">
              <p className="text-text-secondary text-sm">No facility attendance records yet.</p>
              <p className="text-text-secondary text-xs mt-1">Data will appear here once members start checking into facilities.</p>
            </div>
          )}
        </div>
      </div>

      {/* Revenue Bar Chart */}
      <div className="rounded-xl border border-border p-6 bg-white">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-text-primary mb-1">Revenue Streams</h2>
            <p className="text-sm text-text-secondary">Last 6 months — Room Bookings vs Memberships</p>
          </div>
        </div>
        <div className="h-80">
          <Bar data={revenueBarData} options={barOpts} />
        </div>
        <div className="flex items-center justify-center gap-8 mt-6">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-primary"></div>
            <span className="text-sm text-text-secondary">Room Revenue</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-blue-300"></div>
            <span className="text-sm text-text-secondary">Membership Revenue</span>
          </div>
        </div>
      </div>

      {/* Bottom KPI tiles */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {bottomMetrics.map((metric, idx) => (
          <div key={idx} className="rounded-xl border border-border p-6 bg-white">
            <p className="text-sm text-text-secondary mb-2">{metric.label}</p>
            <p className="text-2xl font-bold text-text-primary">{metric.value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
