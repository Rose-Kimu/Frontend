import { useState, useRef } from 'react'
import { FaDownload, FaFileInvoice, FaChartBar, FaCalendar, FaMoneyBillWave } from 'react-icons/fa'
import Button from '../components/Button'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

export default function Reports() {
  const [reportType, setReportType] = useState('daily')
  const [dateRange, setDateRange] = useState({ start: '2026-03-01', end: '2026-03-02' })
  const [isGenerating, setIsGenerating] = useState(false)
  const reportPreviewRef = useRef<HTMLDivElement>(null)

  const reportButtons = [
    { id: 'daily', label: 'Daily Revenue' },
    { id: 'monthly', label: 'Monthly Revenue' },
    { id: 'occupancy', label: 'Room Occupancy' },
    { id: 'payment', label: 'Payment Methods' },
  ]

  const availableReports = [
    {
      id: 1,
      title: 'Daily Revenue Report',
      description: 'Detailed breakdown of daily revenue by category',
      icon: FaMoneyBillWave,
      color: 'bg-green-100 text-green-600',
      date: '2026-03-02'
    },
    {
      id: 2,
      title: 'Monthly Financial Summary',
      description: 'Complete financial overview for the month',
      icon: FaFileInvoice,
      color: 'bg-blue-100 text-blue-600',
      date: 'March 2026'
    },
    {
      id: 3,
      title: 'Occupancy Analytics',
      description: 'Room occupancy trends and statistics',
      icon: FaChartBar,
      color: 'bg-purple-100 text-purple-600',
      date: 'Last 30 Days'
    },
    {
      id: 4,
      title: 'Payment Method Analysis',
      description: 'Breakdown of payment methods used',
      icon: FaCalendar,
      color: 'bg-yellow-100 text-yellow-600',
      date: 'March 2026'
    },
  ]

  const handleDownloadPDF = async (reportTitle: string) => {
    if (!reportPreviewRef.current) return
    
    setIsGenerating(true)
    
    try {
      // Capture the report preview as canvas
      const canvas = await html2canvas(reportPreviewRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
      })
      
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF('p', 'mm', 'a4')
      
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = pdf.internal.pageSize.getHeight()
      const imgWidth = canvas.width
      const imgHeight = canvas.height
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight)
      const imgX = (pdfWidth - imgWidth * ratio) / 2
      const imgY = 10
      
      // Add header
      pdf.setFontSize(18)
      pdf.setTextColor(38, 99, 235)
      pdf.text('Olympic Hotel Management', pdfWidth / 2, 10, { align: 'center' })
      
      pdf.setFontSize(14)
      pdf.setTextColor(0, 0, 0)
      pdf.text(reportTitle, pdfWidth / 2, 20, { align: 'center' })
      
      pdf.setFontSize(10)
      pdf.setTextColor(128, 128, 128)
      pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, pdfWidth / 2, 27, { align: 'center' })
      
      // Add the report content
      pdf.addImage(imgData, 'PNG', imgX, 35, imgWidth * ratio, imgHeight * ratio)
      
      // Add footer
      pdf.setFontSize(8)
      pdf.setTextColor(128, 128, 128)
      pdf.text('© 2026 Olympic Hotel Management System', pdfWidth / 2, pdfHeight - 10, { align: 'center' })
      
      // Save the PDF
      pdf.save(`${reportTitle.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`)
    } catch (error) {
      console.error('Error generating PDF:', error)
      alert('Failed to generate PDF. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleGenerateReport = () => {
    alert(`Report generated successfully!\nType: ${reportType}\nPeriod: ${dateRange.start} to ${dateRange.end}`)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary mb-1">Reports & Analytics</h1>
        <p className="text-sm text-text-secondary">
          Generate and download detailed reports
        </p>
      </div>

      {/* Report Generator */}
      <div className="rounded-xl border border-border p-6 bg-white">
        <h2 className="text-lg font-bold text-text-primary mb-4">Generate Custom Report</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-semibold text-text-primary mb-2">Report Type</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full rounded-lg px-4 py-3 border border-border bg-input-bg text-sm font-semibold outline-none focus:border-border-active transition-colors"
            >
              <option value="daily">Daily Revenue</option>
              <option value="monthly">Monthly Revenue</option>
              <option value="occupancy">Room Occupancy</option>
              <option value="payment">Payment Methods</option>
              <option value="services">Services Revenue</option>
              <option value="housekeeping">Housekeeping Performance</option>
              <option value="maintenance">Maintenance Log</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-text-primary mb-2">Start Date</label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
              className="w-full rounded-lg px-4 py-3 border border-border bg-input-bg text-sm font-semibold outline-none focus:border-border-active transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-text-primary mb-2">End Date</label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
              className="w-full rounded-lg px-4 py-3 border border-border bg-input-bg text-sm font-semibold outline-none focus:border-border-active transition-colors"
            />
          </div>
        </div>

        <div className="flex gap-3">
          <Button onClick={handleGenerateReport} className="flex items-center gap-2">
            <FaChartBar />
            Generate Report
          </Button>
          <button
            onClick={() => handleDownloadPDF(`${reportType} Report`)}
            disabled={isGenerating}
            className="px-6 py-3 text-sm font-bold border-2 border-primary text-primary rounded-lg hover:bg-blue-50 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FaDownload />
            {isGenerating ? 'Generating PDF...' : 'Download PDF'}
          </button>
        </div>
      </div>

      {/* Quick Reports */}
      <div>
        <h2 className="text-lg font-bold text-text-primary mb-4">Quick Access Reports</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {availableReports.map((report) => {
            const Icon = report.icon
            return (
              <div key={report.id} className="rounded-xl border border-border p-6 bg-white hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 rounded-lg ${report.color} flex items-center justify-center`}>
                    <Icon size={24} />
                  </div>
                  <button
                    onClick={() => handleDownloadPDF(report.title)}
                    disabled={isGenerating}
                    className="text-primary hover:bg-blue-50 p-2 rounded-lg transition-colors disabled:opacity-50"
                  >
                    <FaDownload size={18} />
                  </button>
                </div>
                <h3 className="text-lg font-bold text-text-primary mb-2">{report.title}</h3>
                <p className="text-sm text-text-secondary mb-3">{report.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-text-secondary">{report.date}</span>
                  <button className="text-sm text-primary font-semibold hover:underline">
                    View Details →
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Report Preview */}
      <div ref={reportPreviewRef} className="rounded-xl border border-border p-6 bg-white">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-text-primary">Report Preview</h2>
          <div className="flex gap-3">
            {reportButtons.map((btn) => (
              <button
                key={btn.id}
                onClick={() => setReportType(btn.id)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  reportType === btn.id
                    ? 'bg-primary text-white'
                    : 'bg-input-bg text-text-primary hover:bg-gray-200'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {reportType === 'daily' && (
          <div>
            <h3 className="text-lg font-bold text-text-primary mb-4">Daily Revenue Report - March 2, 2026</h3>
            <div className="space-y-3">
              <div className="flex justify-between border-b border-border pb-3">
                <span className="text-text-secondary">Room Revenue</span>
                <span className="font-semibold text-text-primary">$3,200</span>
              </div>
              <div className="flex justify-between border-b border-border pb-3">
                <span className="text-text-secondary">Food & Beverages</span>
                <span className="font-semibold text-text-primary">$850</span>
              </div>
              <div className="flex justify-between border-b border-border pb-3">
                <span className="text-text-secondary">Laundry Services</span>
                <span className="font-semibold text-text-primary">$250</span>
              </div>
              <div className="flex justify-between border-b border-border pb-3">
                <span className="text-text-secondary">Other Services</span>
                <span className="font-semibold text-text-primary">$150</span>
              </div>
              <div className="flex justify-between text-lg font-bold pt-3">
                <span className="text-text-primary">Total Daily Revenue</span>
                <span className="text-primary">$4,450</span>
              </div>
            </div>
          </div>
        )}

        {reportType === 'monthly' && (
          <div>
            <h3 className="text-lg font-bold text-text-primary mb-4">Monthly Revenue Report - March 2026</h3>
            <div className="space-y-3">
              <div className="flex justify-between border-b border-border pb-3">
                <span className="text-text-secondary">Total Revenue</span>
                <span className="font-semibold text-text-primary">$125,000</span>
              </div>
              <div className="flex justify-between border-b border-border pb-3">
                <span className="text-text-secondary">Average Daily Revenue</span>
                <span className="font-semibold text-text-primary">$4,167</span>
              </div>
              <div className="flex justify-between border-b border-border pb-3">
                <span className="text-text-secondary">Total Bookings</span>
                <span className="font-semibold text-text-primary">450</span>
              </div>
              <div className="flex justify-between border-b border-border pb-3">
                <span className="text-text-secondary">Average Occupancy Rate</span>
                <span className="font-semibold text-text-primary">76%</span>
              </div>
            </div>
          </div>
        )}

        {reportType === 'occupancy' && (
          <div>
            <h3 className="text-lg font-bold text-text-primary mb-4">Room Occupancy Report</h3>
            <div className="space-y-3">
              <div className="flex justify-between border-b border-border pb-3">
                <span className="text-text-secondary">Total Rooms</span>
                <span className="font-semibold text-text-primary">50</span>
              </div>
              <div className="flex justify-between border-b border-border pb-3">
                <span className="text-text-secondary">Occupied Rooms</span>
                <span className="font-semibold text-text-primary">32</span>
              </div>
              <div className="flex justify-between border-b border-border pb-3">
                <span className="text-text-secondary">Occupancy Rate</span>
                <span className="font-semibold text-primary">64%</span>
              </div>
              <div className="flex justify-between border-b border-border pb-3">
                <span className="text-text-secondary">Average Length of Stay</span>
                <span className="font-semibold text-text-primary">3.2 nights</span>
              </div>
            </div>
          </div>
        )}

        {reportType === 'payment' && (
          <div>
            <h3 className="text-lg font-bold text-text-primary mb-4">Payment Method Report - March 2026</h3>
            <div className="space-y-3">
              <div className="flex justify-between border-b border-border pb-3">
                <span className="text-text-secondary">Cash</span>
                <span className="font-semibold text-text-primary">$45,000 (36%)</span>
              </div>
              <div className="flex justify-between border-b border-border pb-3">
                <span className="text-text-secondary">Mobile Money</span>
                <span className="font-semibold text-text-primary">$38,000 (30%)</span>
              </div>
              <div className="flex justify-between border-b border-border pb-3">
                <span className="text-text-secondary">Bank Transfer</span>
                <span className="font-semibold text-text-primary">$30,000 (24%)</span>
              </div>
              <div className="flex justify-between border-b border-border pb-3">
                <span className="text-text-secondary">Credit Card</span>
                <span className="font-semibold text-text-primary">$12,000 (10%)</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
