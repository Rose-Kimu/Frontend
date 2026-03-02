export type RoomStatus = 'Available' | 'Occupied' | 'Reserved' | 'Under Cleaning' | 'Under Maintenance'

export type UserRole = 'Receptionist' | 'Manager' | 'Accountant' | 'Admin'

export type PaymentMethod = 'Cash' | 'Mobile Money' | 'Bank' | 'Credit Card'

export interface User {
  id: string
  username: string
  role: UserRole
  email: string
}

export interface Room {
  id: string
  roomNumber: string
  status: RoomStatus
  ratePerNight: number
  type?: string
}

export interface Guest {
  id: string
  fullName: string
  phone: string
  email: string
  idNumber: string
}

export interface Reservation {
  id: string
  guestId: string
  roomId: string
  arrivalDate: string
  departureDate: string
  advancePayment?: number
  status: 'Pending' | 'Confirmed' | 'Checked In' | 'Checked Out' | 'Cancelled'
}

export interface CheckIn {
  guestId: string
  roomId: string
  checkInDate: string
  ratePerNight: number
  paymentMethod: PaymentMethod
  advancePayment?: number
}

export interface Service {
  id: string
  roomNumber: string
  serviceType: 'Food' | 'Beverages' | 'Laundry' | 'Other'
  description: string
  amount: number
  date: string
}

export interface Payment {
  id: string
  guestName: string
  amount: number
  paymentMethod: PaymentMethod
  date: string
  reservedService?: string
}
