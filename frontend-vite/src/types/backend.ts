// ---------------------------------------------------------------------------
// AUTO-GENERATED TYPES FOR FRONTEND INTEGRATION
// Copy this file to: frontend/src/types/backend.ts
// ---------------------------------------------------------------------------

// --- ENUMS & CONSTANTS ---

export type UserRole = 'Admin' | 'Manager' | 'Receptionist' | 'Housekeeper' | 'Chef' | 'Guest' | 'Accountant';

export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'DELETED' | 'SUSPENDED';

export type ApprovalStatus = 'DRAFT' | 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED';

// Rooms
export const ROOM_STATUS = {
    AVAILABLE: 'available',
    OCCUPIED: 'occupied',
    RESERVED: 'reserved',
    MAINTENANCE: 'under_maintenance',
    CLEANING: 'under_cleaning'
} as const;

export type RoomStatus = typeof ROOM_STATUS[keyof typeof ROOM_STATUS];

// Bookings
export const BOOKING_STATUS = {
    PENDING: 'pending',
    CONFIRMED: 'confirmed',
    CHECKED_IN: 'checked_in',
    CHECKED_OUT: 'checked_out',
    CANCELLED: 'cancelled'
} as const;

export type BookingStatus = typeof BOOKING_STATUS[keyof typeof BOOKING_STATUS];

// Services
export const SERVICE_TYPES = {
    ROOM_SERVICE: 'room_service',
    HOUSEKEEPING: 'housekeeping',
    LAUNDRY: 'laundry',
    CONCIERGE: 'concierge'
} as const;

export type ServiceType = typeof SERVICE_TYPES[keyof typeof SERVICE_TYPES];


// --- API RESPONSE INTERFACES (CamelCase due to Backend Adapter) ---

export interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    name?: string; // Helper field returned by login
    role?: UserRole | string; // Helper field returned by login, broadened for robust handling
    hotelId?: string; // Helper field returned by login
    status: UserStatus;
    profile?: Profile; // Nested profile data
}

export interface Profile {
    phoneNumber?: string;
    nationality?: string;
    passportNumber?: string;
    photoUrl?: string; // URL to S3 image
}

export interface RoomType {
    id: string;
    name: string;      // e.g. "Deluxe King"
    description?: string;
    pricePerNight: string; // Decimal string from backend (formatted as string to preserve precision)
    capacity: number;
    amenities: string[]; // JSON array
}

export interface Room {
    id: string;
    roomNumber: string;
    roomType: RoomType; // Nested object
    status: RoomStatus;
    floor?: string;
    isActive: boolean;
}

export interface Booking {
    id: string;
    bookingReference: string;
    guest: User;      // Expanded user object (or ID depending on endpoint depth)
    guestInfo: {      // Snapshot of guest info at time of booking
        name: string;
        email: string;
        phone: string;
    };
    room: Room;       // Expanded room object
    checkInDate: string;  // ISO Date "2026-03-08"
    checkOutDate: string;
    actualCheckInTime?: string;
    actualCheckOutTime?: string;
    totalAmount: string; // Decimal string
    amountPaid: string;  // Decimal string
    status: BookingStatus;
    guestsCount: number;
    currency: string;
}

export interface ServiceRequest {
    id: string;
    requestNumber: string;
    room: string; // ID of the room (or expanded Room object, check serializer)
    serviceType: ServiceType;
    status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
    details: {
        items?: Array<{ name: string; quantity: number; price: number }>;
        notes?: string;
    };
    urgency: 'low' | 'normal' | 'urgent';
    cost: string;     // Decimal string
    createdAt: string; // ISO Datetime
}

// --- API GENERIC RESPONSE ---

export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    message?: string;
    errors?: any;
}

// Login Response specific structure
export interface LoginResponse {
    success: boolean;
    user: {
        id: string;
        name: string;
        email: string;
        role: UserRole;
        hotelId: string;
    };
    token: string;
}
