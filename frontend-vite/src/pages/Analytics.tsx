import { FaArrowUp, FaArrowDown, FaDownload } from 'react-icons/fa'
import Button from '../components/Button'
import { Chart as ChartJS, ArcElement, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler } from 'chart.js'
import { Doughnut, Line, Bar } from 'react-chartjs-2'

ChartJS.register(ArcElement, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler)

export default function Analytics() {
  const stats = [
    { 
      label: 'Occupancy Rate', 
      value: '78.4%', 
      change: '+2.4%', 
      trend: 'up', 
      period: 'vs last month',
      link: 'View raw data'
    },
    { 
      label: 'Avg. Daily Rate (ADR)', 
      value: '$245.00', 
      change: '+15.2%', 
      trend: 'up', 
      period: 'vs last month',
      link: 'View raw data'
    },
    { 
      label: 'Monthly Revenue', 
      value: '$1.2M', 
      change: '-3.5%', 
      trend: 'down', 
      period: 'vs last month',
      link: 'View raw data'
    },
  ]

  // Doughnut chart data for occupancy
  const occupancyChartData = {
    labels: ['Occupied (342 Rooms)', 'Available (96 Rooms)'],
    datasets: [
      {
        data: [78, 22],
        backgroundColor: ['#2663EB', '#E4E4E4'],
        borderWidth: 0,
      },
    ],
  }

  const occupancyChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: function(context: any) {
            return context.label + ': ' + context.parsed + '%'
          }
        }
      }
    },
    cutout: '70%',
  }

  // Line chart data for peak facility usage
  const peakUsageData = {
    labels: ['04:00', '08:00', '12:00', '16:00', '18:00', '20:00', '22:00'],
    datasets: [
      {
        label: 'Gym Usage',
        data: [10, 20, 35, 50, 45, 30, 15],
        borderColor: '#5187FF',
        backgroundColor: 'rgba(81, 135, 255, 0.1)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Pool Usage',
        data: [5, 15, 25, 40, 35, 25, 10],
        borderColor: '#93B4FF',
        backgroundColor: 'rgba(147, 180, 255, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  }

  const peakUsageOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 80,
        grid: {
          color: '#F0F0F0',
        },
        ticks: {
          callback: function(value: any) {
            return value
          }
        }
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
  }

  // Bar chart data for revenue streams
  const revenueData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Room Revenue',
        data: [3200, 3800, 3500, 4200, 3900, 4500],
        backgroundColor: '#2663EB',
      },
      {
        label: 'Facility Memberships',
        data: [800, 900, 1000, 1100, 1200, 1300],
        backgroundColor: '#93B4FF',
      },
    ],
  }

  const revenueOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: function(context: any) {
            return context.dataset.label + ': $' + context.parsed.y
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: '#F0F0F0',
        },
        ticks: {
          callback: function(value: any) {
            return '$' + value
          }
        }
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
  }

  const metrics = [
    { label: 'Guest Loyalty', value: '8.2%', change: '+0.5', color: 'blue' },
    { label: 'Avg. Stay Duration', value: '3.2 Days', change: '-0.3', color: 'blue' },
    { label: 'RevPAR', value: '$192.08', change: '+5.2', color: 'green' },
    { label: 'Maintenance Load', value: '14 Units', change: 'Decreased', color: 'gray' },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-text-primary mb-2">Strategic Analytics</h1>
          <p className="text-sm text-text-secondary">
            Comprehensive performance overview for Grand Plaza Resort
          </p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 text-sm font-semibold text-text-secondary border border-border rounded-lg hover:bg-input-bg transition-colors">
            Last 30 Days
          </button>
          <Button className="flex items-center gap-2">
            <FaDownload size={14} />
            Live Report
          </Button>
        </div>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className="rounded-xl border border-border p-6 bg-white hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <p className="text-sm text-text-secondary font-medium">{stat.label}</p>
              <button className="text-primary hover:bg-blue-50 p-1 rounded">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8 3a1 1 0 011-1h5a1 1 0 011 1v5a1 1 0 11-2 0V5.414l-5.293 5.293a1 1 0 01-1.414-1.414L11.586 4H9a1 1 0 01-1-1z"/>
                  <path d="M3 5a2 2 0 012-2h1a1 1 0 010 2H5v9h9v-1a1 1 0 112 0v1a2 2 0 01-2 2H5a2 2 0 01-2-2V5z"/>
                </svg>
              </button>
            </div>
            <div className="mb-3">
              <p className="text-4xl font-bold text-text-primary">{stat.value}</p>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`flex items-center gap-1 text-sm font-semibold ${
                  stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {stat.trend === 'up' ? <FaArrowUp size={12} /> : <FaArrowDown size={12} />}
                  {stat.change}
                </span>
                <span className="text-sm text-text-secondary">{stat.period}</span>
              </div>
            </div>
            <button className="text-sm text-primary hover:underline mt-3">
              {stat.link} →
            </button>
          </div>
        ))}
      </div>

      {/* Occupancy and Peak Usage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Current Occupancy */}
        <div className="rounded-xl border border-border p-6 bg-white">
          <h2 className="text-lg font-bold text-text-primary mb-2">Current Occupancy</h2>
          <p className="text-sm text-text-secondary mb-6">Real-time room status vs. total capacity</p>
          
          <div className="flex items-center justify-center mb-6 relative">
            <div className="w-64 h-64">
              <Doughnut data={occupancyChartData} options={occupancyChartOptions} />
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-5xl font-bold text-text-primary">78%</span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-primary"></div>
                <span className="text-sm text-text-secondary">Occupied (342 Rooms)</span>
              </div>
              <span className="text-sm font-semibold text-text-primary">78%</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-gray-200"></div>
                <span className="text-sm text-text-secondary">Available (96 Rooms)</span>
              </div>
              <span className="text-sm font-semibold text-text-primary">22%</span>
            </div>
          </div>
        </div>

        {/* Peak Facility Usage */}
        <div className="rounded-xl border border-border p-6 bg-white">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-text-primary mb-2">Peak Facility Usage</h2>
              <p className="text-sm text-text-secondary">Active users & days in the past 2 weeks</p>
            </div>
            <button className="text-sm text-primary font-semibold">
              ⚙ Facility Settings
            </button>
          </div>

          <div className="h-64">
            <Line data={peakUsageData} options={peakUsageOptions} />
          </div>

          <div className="flex items-center gap-6 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#5187FF]"></div>
              <span className="text-sm text-text-secondary">Gym Usage</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#93B4FF]"></div>
              <span className="text-sm text-text-secondary">Pool Usage</span>
            </div>
          </div>
        </div>
      </div>

      {/* Revenue Streams */}
      <div className="rounded-xl border border-border p-6 bg-white">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-text-primary mb-2">Revenue Streams</h2>
            <p className="text-sm text-text-secondary">Compare with Room Bookings and Facility Memberships</p>
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 text-sm font-semibold text-text-secondary border border-border rounded-lg hover:bg-input-bg transition-colors">
              Export PDF
            </button>
            <button className="px-4 py-2 text-sm font-semibold bg-primary text-white rounded-lg hover:opacity-90 transition-opacity">
              Financial Audit
            </button>
          </div>
        </div>

        <div className="h-80">
          <Bar data={revenueData} options={revenueOptions} />
        </div>

        <div className="flex items-center justify-center gap-8 mt-6">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-primary"></div>
            <span className="text-sm text-text-secondary">Room Revenue</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-blue-300"></div>
            <span className="text-sm text-text-secondary">Facility Memberships</span>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-border">
          <p className="text-sm text-text-secondary mb-4">
            RevPAR revenue increased by 5.2% this quarter due to conference bookings
          </p>
          <button className="text-sm text-primary font-semibold hover:underline">
            View Detailed Billing →
          </button>
        </div>
      </div>

      {/* Bottom Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {metrics.map((metric, idx) => (
          <div key={idx} className="rounded-xl border border-border p-6 bg-white">
            <p className="text-sm text-text-secondary mb-2">{metric.label}</p>
            <p className="text-2xl font-bold text-text-primary mb-2">{metric.value}</p>
            <div className="w-full bg-gray-200 rounded-full h-1.5 mb-2">
              <div 
                className={`h-1.5 rounded-full ${
                  metric.color === 'blue' ? 'bg-primary' : 
                  metric.color === 'green' ? 'bg-green-500' : 
                  'bg-gray-400'
                }`}
                style={{ width: '65%' }}
              ></div>
            </div>
            <p className="text-xs text-text-secondary">{metric.change}</p>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="text-center py-4">
        <p className="text-xs text-text-secondary">
          © 2026 KeyToDo "Your Management System" Strategic SaaS v4.3.1
        </p>
      </div>
    </div>
  )
}
