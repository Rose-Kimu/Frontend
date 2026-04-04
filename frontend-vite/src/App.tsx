import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Login from './pages/Login'
import GuestRegister from './pages/GuestRegister'
import Dashboard from './pages/Dashboard'
import CheckIn from './pages/CheckIn'
import CheckOut from './pages/CheckOut'
import RoomManagement from './pages/RoomManagement'
import Reservations from './pages/Reservations'
import Reports from './pages/Reports'
import Analytics from './pages/Analytics'
import Services from './pages/Services'
import Billing from './pages/Billing'
import Housekeeping from './pages/Housekeeping'
import Employees from './pages/Employees'
import Maintenance from './pages/Maintenance'
import GuestPortal from './pages/GuestPortal'
import GuestFolio from './pages/GuestFolio'
import Guests from './pages/Guests'
import Facilities from './pages/Facilities'
import Memberships from './pages/Memberships'
import BookRoom from './pages/BookRoom'
import Unauthorized from './pages/Unauthorized'
import Layout from './components/Layout'
import GuestLayout from './components/GuestLayout'
import ProtectedRoute from './components/ProtectedRoute'

// Redirect root based on auth state: logged-in staff → dashboard, everyone else → room browsing
function HomeRedirect() {
  const { isAuthenticated, user } = useAuth()
  if (isAuthenticated && user?.role !== 'Guest') return <Navigate to="/dashboard" replace />
  return <Navigate to="/guest/book-room" replace />
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<GuestRegister />} />
          <Route path="/unauthorized" element={<Unauthorized />} />
          
          {/* Guest Portal Routes */}
          <Route path="/guest" element={<GuestLayout />}>
            <Route index element={<Navigate to="/guest/portal" replace />} />
            <Route path="portal" element={<GuestPortal />} />
            <Route path="book-room" element={<BookRoom />} />
          </Route>

          {/* Staff Routes */}
          <Route path="/" element={<Layout />}>
            <Route index element={<HomeRedirect />} />
            <Route
              path="dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="analytics"
              element={
                <ProtectedRoute>
                  <Analytics />
                </ProtectedRoute>
              }
            />
            <Route
              path="check-in"
              element={
                <ProtectedRoute>
                  <CheckIn />
                </ProtectedRoute>
              }
            />
            <Route
              path="check-out"
              element={
                <ProtectedRoute>
                  <CheckOut />
                </ProtectedRoute>
              }
            />
            <Route
              path="rooms"
              element={
                <ProtectedRoute>
                  <RoomManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="reservations"
              element={
                <ProtectedRoute>
                  <Reservations />
                </ProtectedRoute>
              }
            />
            <Route
              path="guests"
              element={
                <ProtectedRoute>
                  <Guests />
                </ProtectedRoute>
              }
            />
            <Route
              path="reports"
              element={
                <ProtectedRoute>
                  <Reports />
                </ProtectedRoute>
              }
            />
            <Route
              path="services"
              element={
                <ProtectedRoute>
                  <Services />
                </ProtectedRoute>
              }
            />
            <Route
              path="billing"
              element={
                <ProtectedRoute>
                  <Billing />
                </ProtectedRoute>
              }
            />
            <Route
              path="housekeeping"
              element={
                <ProtectedRoute>
                  <Housekeeping />
                </ProtectedRoute>
              }
            />
            <Route
              path="employees"
              element={
                <ProtectedRoute>
                  <Employees />
                </ProtectedRoute>
              }
            />
            <Route
              path="maintenance"
              element={
                <ProtectedRoute>
                  <Maintenance />
                </ProtectedRoute>
              }
            />
            <Route
              path="facilities"
              element={
                <ProtectedRoute>
                  <Facilities />
                </ProtectedRoute>
              }
            />
            <Route
              path="memberships"
              element={
                <ProtectedRoute>
                  <Memberships />
                </ProtectedRoute>
              }
            />
            <Route
              path="folio/:guestId"
              element={
                <ProtectedRoute>
                  <GuestFolio />
                </ProtectedRoute>
              }
            />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
