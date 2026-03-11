import { Outlet, Link, useLocation } from 'react-router-dom'
import { FaSignOutAlt, FaUser, FaBed } from 'react-icons/fa'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function GuestLayout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [dropdownOpen, setDropdownOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Guest Navbar */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-6">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary rounded flex items-center justify-center">
                  <span className="text-white text-sm font-bold">K</span>
                </div>
                <div>
                  <h1 className="text-lg font-bold text-gray-900">KeyToGo</h1>
                  <p className="text-xs text-gray-500">🏨 Grand Plaza Towers</p>
                </div>
              </div>
              
              <nav className="hidden md:flex gap-2">
                <Link
                  to="/guest/portal"
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    location.pathname === '/guest/portal'
                      ? 'bg-primary text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  My Stay
                </Link>
                <Link
                  to="/guest/book-room"
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 ${
                    location.pathname === '/guest/book-room'
                      ? 'bg-primary text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <FaBed size={14} />
                  Book a Room
                </Link>
              </nav>
            </div>

            <div className="flex items-center gap-4">
              <button className="relative">
                <span className="text-xl">🔔</span>
              </button>
              
              <div className="relative">
                {user ? (
                  <div
                    className="flex items-center gap-2 cursor-pointer"
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-900 text-right">{user.name}</p>
                      <p className="text-xs text-gray-500 text-right">{user.email}</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-blue-600 text-white flex items-center justify-center text-sm font-bold">
                      <FaUser />
                    </div>
                  </div>
                ) : (
                  <Link 
                    to="/login"
                    className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition"
                  >
                    Log In / Sign Up
                  </Link>
                )}

                {dropdownOpen && user && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg z-50 p-4 border border-gray-200">
                    <button
                      onClick={logout}
                      className="flex justify-between items-center text-gray-700 hover:text-primary cursor-pointer w-full text-sm"
                    >
                      <span className="font-semibold">Logout</span>
                      <FaSignOutAlt className="text-red-600" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Page Content */}
      <div className="container mx-auto px-4 py-8">
        <Outlet />
      </div>
    </div>
  )
}
