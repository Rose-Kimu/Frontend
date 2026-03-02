import { Outlet, Link, useLocation } from 'react-router-dom'
import { FaHome, FaSignInAlt, FaSignOutAlt, FaBed, FaCalendar, FaChartBar, FaBars, FaTimes, FaUser, FaConciergeBell, FaFileInvoiceDollar, FaBroom, FaUsers, FaTools, FaFileInvoice, FaUserFriends, FaBuilding, FaStar } from 'react-icons/fa'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { canAccessRoute } from '../utils/permissions'

export default function Layout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)

  const allLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: FaHome, section: 'main' },
    { path: '/analytics', label: 'Analytics', icon: FaChartBar, section: 'main' },
    { path: '/check-in', label: 'Check-In', icon: FaSignInAlt, section: 'main' },
    { path: '/check-out', label: 'Check-Out', icon: FaSignOutAlt, section: 'main' },
    { path: '/rooms', label: 'Rooms', icon: FaBed, section: 'main' },
    { path: '/reservations', label: 'Reservations', icon: FaCalendar, section: 'main' },
    { path: '/guests', label: 'Guests & Folios', icon: FaUserFriends, section: 'main' },
    { path: '/services', label: 'Services', icon: FaConciergeBell, section: 'operations' },
    { path: '/billing', label: 'Billing', icon: FaFileInvoiceDollar, section: 'operations' },
    { path: '/housekeeping', label: 'Housekeeping', icon: FaBroom, section: 'operations' },
    { path: '/maintenance', label: 'Maintenance', icon: FaTools, section: 'operations' },
    { path: '/facilities', label: 'Facilities', icon: FaBuilding, section: 'operations' },
    { path: '/employees', label: 'Employees', icon: FaUsers, section: 'management' },
    { path: '/memberships', label: 'Memberships', icon: FaStar, section: 'management' },
    { path: '/reports', label: 'Reports', icon: FaFileInvoice, section: 'management' },
  ]

  // Filter links based on user permissions
  const links = allLinks.filter(link => canAccessRoute(link.path, user?.role))

  // Group links by section
  const mainLinks = links.filter(l => l.section === 'main')
  const operationsLinks = links.filter(l => l.section === 'operations')
  const managementLinks = links.filter(l => l.section === 'management')

  const currentPage = location.pathname.split('/').pop() || 'dashboard'

  const renderLinks = (sectionLinks: typeof links) => (
    <>
      {sectionLinks.map((link) => {
        const isActive = location.pathname === link.path
        const Icon = link.icon
        return (
          <Link
            key={link.path}
            to={link.path}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-colors ${
              isActive
                ? 'bg-white text-primary font-semibold'
                : 'text-text-primary hover:bg-white'
            }`}
          >
            <Icon size={18} />
            <span className="text-sm">{link.label}</span>
          </Link>
        )
      })}
    </>
  )

  return (
    <div className="flex h-screen w-screen overflow-hidden">
      {/* Sidebar */}
      <div className="hidden lg:block w-64 h-screen bg-input-bg fixed border-r border-border overflow-y-auto">
        <div className="border-b border-border p-6">
          <h3 className="text-xl text-primary font-bold">Olympic Hotel</h3>
          {user && (
            <p className="text-xs text-text-secondary mt-1">
              Role: {user.role}
            </p>
          )}
        </div>
        
        {mainLinks.length > 0 && (
          <div className="border-b border-border p-6">
            <h1 className="uppercase text-text-secondary text-xs font-medium tracking-widest mb-4">
              Main
            </h1>
            {renderLinks(mainLinks)}
          </div>
        )}

        {operationsLinks.length > 0 && (
          <div className="border-b border-border p-6">
            <h1 className="uppercase text-text-secondary text-xs font-medium tracking-widest mb-4">
              Operations
            </h1>
            {renderLinks(operationsLinks)}
          </div>
        )}

        {managementLinks.length > 0 && (
          <div className="border-b border-border p-6">
            <h1 className="uppercase text-text-secondary text-xs font-medium tracking-widest mb-4">
              Management
            </h1>
            {renderLinks(managementLinks)}
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="flex flex-col lg:ml-64 w-full lg:w-[calc(100%-16rem)] bg-white">
        {/* Navbar */}
        <div className="sticky top-0 z-10 bg-white border-b border-border">
          <div className="flex justify-between items-center py-3 px-6">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="lg:hidden"
              >
                {isMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
              </button>
              <div className="p-2 bg-input-bg rounded-lg">
                <h3 className="text-text-primary text-sm font-bold capitalize">
                  {currentPage.replace('-', ' ')}
                </h3>
              </div>
            </div>

            <div className="relative">
              <div
                className="flex gap-3 border border-border rounded-lg p-2 cursor-pointer"
                onClick={() => setDropdownOpen(!dropdownOpen)}
              >
                <div className="bg-primary w-9 h-9 rounded-full flex items-center justify-center text-white">
                  <FaUser />
                </div>
                <div className="hidden md:flex flex-col justify-between">
                  <h4 className="text-sm text-text-primary font-bold">{user?.name || 'User'}</h4>
                  <h4 className="text-xs text-text-secondary font-semibold">{user?.email || 'user@hotel.com'}</h4>
                </div>
              </div>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg z-50 p-4 border border-border">
                  <div className="mb-3 pb-3 border-b border-border">
                    <p className="text-xs text-text-secondary">Role</p>
                    <p className="text-sm font-semibold text-text-primary">{user?.role}</p>
                  </div>
                  <button
                    onClick={logout}
                    className="flex justify-between items-center text-text-secondary hover:text-primary cursor-pointer w-full text-sm"
                  >
                    <span>Logout</span>
                    <FaSignOutAlt className="text-red-600" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="lg:hidden absolute top-16 left-0 right-0 bottom-0 z-40 p-4 bg-white overflow-y-auto shadow-lg">
            {mainLinks.length > 0 && (
              <div className="flex flex-col gap-2 mt-6">
                <h1 className="uppercase text-text-secondary text-xs font-medium tracking-widest mb-2">
                  Main
                </h1>
                {mainLinks.map((link) => {
                  const Icon = link.icon
                  return (
                    <Link
                      key={link.path}
                      to={link.path}
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-input-bg transition-colors"
                    >
                      <Icon size={18} />
                      <span className="text-sm">{link.label}</span>
                    </Link>
                  )
                })}
              </div>
            )}

            {operationsLinks.length > 0 && (
              <div className="flex flex-col gap-2 mt-6">
                <h1 className="uppercase text-text-secondary text-xs font-medium tracking-widest mb-2">
                  Operations
                </h1>
                {operationsLinks.map((link) => {
                  const Icon = link.icon
                  return (
                    <Link
                      key={link.path}
                      to={link.path}
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-input-bg transition-colors"
                    >
                      <Icon size={18} />
                      <span className="text-sm">{link.label}</span>
                    </Link>
                  )
                })}
              </div>
            )}

            {managementLinks.length > 0 && (
              <div className="flex flex-col gap-2 mt-6">
                <h1 className="uppercase text-text-secondary text-xs font-medium tracking-widest mb-2">
                  Management
                </h1>
                {managementLinks.map((link) => {
                  const Icon = link.icon
                  return (
                    <Link
                      key={link.path}
                      to={link.path}
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-input-bg transition-colors"
                    >
                      <Icon size={18} />
                      <span className="text-sm">{link.label}</span>
                    </Link>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
