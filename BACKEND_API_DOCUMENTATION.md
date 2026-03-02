# Hotel Management System - Backend API Documentation

## Overview
This document details all the data structures and API endpoints that the frontend sends to the backend. The system supports multiple user roles: **Staff/Admin**, **Guests**, and **Management**.

---

## Table of Contents
1. [Authentication & User Management](#1-authentication--user-management)
2. [Guest Services](#2-guest-services)
3. [Room Management](#3-room-management)
4. [Payment Processing](#4-payment-processing)
5. [Facilities & Memberships](#5-facilities--memberships)
6. [Reports & Analytics](#6-reports--analytics)

---

## 1. Authentication & User Management

### 1.1 User Login
**Endpoint:** `POST /api/auth/login`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "user_123",
    "name": "John Doe",
    "email": "user@example.com",
    "role": "staff" | "guest" | "admin" | "manager",
    "hotelId": "hotel_001"
  },
  "token": "jwt_token_here"
}
```

### 1.2 User Logout
**Endpoint:** `POST /api/auth/logout`

**Headers:**
```
Authorization: Bearer {token}
```

---

## 2. Guest Services

### 2.1 Room Service Order
**Endpoint:** `POST /api/guest/room-service`

**User Role:** Guest

**Request Body:**
```json
{
  "roomNumber": "305",
  "items": [
    {
      "id": "1",
      "name": "Continental Breakfast",
      "category": "Breakfast",
      "price": 25,
      "quantity": 2,
      "description": "Toast, eggs, coffee, juice"
    },
    {
      "id": "8",
      "name": "Fresh Juice",
      "category": "Beverages",
      "price": 8,
      "quantity": 1,
      "description": "Orange, apple, or mango"
    }
  ],
  "specialInstructions": "No onions, extra napkins please",
  "total": 58,
  "timestamp": "2026-03-02T10:30:00Z"
}
```

**Response:**
```json
{
  "success": true,
  "orderId": "RS-20260302-001",
  "estimatedDelivery": "30-45 minutes",
  "message": "Order placed successfully"
}
```

### 2.2 Housekeeping Request
**Endpoint:** `POST /api/guest/housekeeping`

**User Role:** Guest

**Request Body:**
```json
{
  "roomNumber": "305",
  "services": [
    "full-cleaning",
    "bed-making",
    "towels",
    "toiletries"
  ],
  "urgency": "normal" | "low" | "urgent",
  "notes": "Please clean after 2 PM",
  "timestamp": "2026-03-02T10:30:00Z"
}
```

**Service Types:**
- `full-cleaning`: Complete room cleaning service
- `bed-making`: Fresh linens and bed arrangement
- `towels`: Replace used towels
- `toiletries`: Shampoo, soap, etc.
- `trash`: Empty waste bins
- `vacuum`: Floor cleaning

**Urgency Levels:**
- `low`: When convenient
- `normal`: Within 2 hours
- `urgent`: ASAP

**Response:**
```json
{
  "success": true,
  "requestId": "HK-20260302-001",
  "estimatedTime": "Within 2 hours",
  "message": "Housekeeping request submitted"
}
```

### 2.3 Laundry Service Request
**Endpoint:** `POST /api/guest/laundry`

**User Role:** Guest

**Request Body:**
```json
{
  "roomNumber": "305",
  "items": [
    {
      "id": "shirt",
      "name": "Shirt",
      "price": 3,
      "quantity": 5
    },
    {
      "id": "pants",
      "name": "Pants/Trousers",
      "price": 4,
      "quantity": 2
    }
  ],
  "serviceType": "standard" | "express" | "same-day",
  "pickupTime": "morning" | "afternoon" | "evening" | "anytime",
  "notes": "Stain on blue shirt collar",
  "total": 23,
  "timestamp": "2026-03-02T10:30:00Z"
}
```

**Service Types:**
- `standard`: 24 hours (1x price)
- `express`: 6 hours (1.5x price)
- `same-day`: 4 hours (2x price)

**Pickup Times:**
- `morning`: 8:00 AM - 12:00 PM
- `afternoon`: 12:00 PM - 4:00 PM
- `evening`: 4:00 PM - 8:00 PM
- `anytime`: Flexible

**Response:**
```json
{
  "success": true,
  "requestId": "LS-20260302-001",
  "pickupTime": "Morning (8:00 AM - 12:00 PM)",
  "returnTime": "2026-03-03T08:00:00Z",
  "message": "Laundry pickup scheduled"
}
```

### 2.4 Concierge Request
**Endpoint:** `POST /api/guest/concierge`

**User Role:** Guest

**Request Body:**
```json
{
  "roomNumber": "305",
  "requestType": "restaurant" | "transport" | "tour" | "tickets" | "shopping" | "spa" | "recommendations" | "other",
  "message": "I need a reservation for 2 at a fine dining restaurant tonight around 7 PM. Prefer Italian cuisine.",
  "urgency": "flexible" | "normal" | "urgent",
  "timestamp": "2026-03-02T10:30:00Z"
}
```

**Request Types:**
- `restaurant`: Restaurant Reservation
- `transport`: Transportation
- `tour`: Tour Booking
- `tickets`: Event Tickets
- `shopping`: Shopping Assistance
- `spa`: Spa Appointment
- `recommendations`: Local Recommendations
- `other`: Other Request

**Urgency Levels:**
- `flexible`: No rush
- `normal`: Within today
- `urgent`: ASAP

**Response:**
```json
{
  "success": true,
  "requestId": "CC-20260302-001",
  "responseTime": "Within 30 minutes",
  "message": "Request submitted to concierge"
}
```

---

## 3. Room Management

### 3.1 Room Booking (Guest)
**Endpoint:** `POST /api/bookings/create`

**User Role:** Guest

**Request Body:**
```json
{
  "roomId": "1",
  "roomNumber": "101",
  "roomType": "Deluxe King",
  "checkIn": "2026-03-05",
  "checkOut": "2026-03-08",
  "guests": 2,
  "nights": 3,
  "pricePerNight": 150,
  "totalAmount": 450,
  "guestInfo": {
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+256772123456"
  },
  "timestamp": "2026-03-02T10:30:00Z"
}
```

**Response:**
```json
{
  "success": true,
  "bookingId": "BK-20260302-001",
  "confirmationNumber": "CONF-123456",
  "message": "Booking confirmed successfully"
}
```

### 3.2 Check-In (Staff)
**Endpoint:** `POST /api/rooms/check-in`

**User Role:** Staff/Admin

**Request Body:**
```json
{
  "bookingId": "BK-20260302-001",
  "roomNumber": "101",
  "guestName": "John Doe",
  "guestEmail": "john@example.com",
  "guestPhone": "+256772123456",
  "idType": "passport" | "national_id" | "drivers_license",
  "idNumber": "P1234567",
  "checkInDate": "2026-03-05",
  "checkOutDate": "2026-03-08",
  "numberOfGuests": 2,
  "advancePayment": 200,
  "staffId": "staff_123",
  "timestamp": "2026-03-05T14:00:00Z"
}
```

**Response:**
```json
{
  "success": true,
  "checkInId": "CI-20260305-001",
  "roomKey": "Digital key sent to guest email",
  "message": "Check-in completed successfully"
}
```

### 3.3 Check-Out (Staff)
**Endpoint:** `POST /api/rooms/check-out`

**User Role:** Staff/Admin

**Request Body:**
```json
{
  "roomNumber": "101",
  "guestName": "John Doe",
  "checkInDate": "2026-03-05",
  "checkOutDate": "2026-03-08",
  "nights": 3,
  "charges": {
    "roomCharges": 450,
    "services": [
      {
        "type": "Room Service",
        "amount": 25
      },
      {
        "type": "Laundry",
        "amount": 15
      }
    ],
    "tax": 49,
    "advancePayment": 200,
    "totalOutstanding": 339
  },
  "staffId": "staff_123",
  "timestamp": "2026-03-08T11:00:00Z"
}
```

**Response:**
```json
{
  "success": true,
  "checkOutId": "CO-20260308-001",
  "finalBill": 339,
  "message": "Check-out processed successfully"
}
```

---

## 4. Payment Processing

### 4.1 Process Payment
**Endpoint:** `POST /api/payments/process`

**User Role:** Staff/Admin/Guest

**Request Body:**

#### Cash Payment
```json
{
  "method": "cash",
  "amount": 450,
  "bookingId": "ROOM-101",
  "guestName": "John Doe",
  "transactionId": "TXN-1709380800000",
  "staffId": "staff_123",
  "timestamp": "2026-03-02T10:30:00Z"
}
```

#### MTN Mobile Money Payment
```json
{
  "method": "momo",
  "amount": 450,
  "bookingId": "ROOM-101",
  "guestName": "John Doe",
  "phoneNumber": "256772123456",
  "transactionId": "TXN-1709380800000",
  "staffId": "staff_123",
  "timestamp": "2026-03-02T10:30:00Z"
}
```

#### Bank Transfer Payment
```json
{
  "method": "bank",
  "amount": 450,
  "bookingId": "ROOM-101",
  "guestName": "John Doe",
  "bankName": "Stanbic Bank",
  "accountNumber": "1234567890",
  "reference": "REF-123456",
  "transactionId": "TXN-1709380800000",
  "staffId": "staff_123",
  "timestamp": "2026-03-02T10:30:00Z"
}
```

**Payment Methods:**
- `cash`: Cash payment
- `momo`: MTN Mobile Money
- `bank`: Bank Transfer

**Bank Options:**
- Stanbic Bank
- Centenary Bank
- DFCU Bank
- Equity Bank
- Standard Chartered
- Absa Bank
- Other

**Response:**
```json
{
  "success": true,
  "paymentId": "PAY-20260302-001",
  "transactionId": "TXN-1709380800000",
  "receiptNumber": "RCP-20260302-001",
  "message": "Payment processed successfully"
}
```

---

## 5. Facilities & Memberships

### 5.1 Create/Update Facility
**Endpoint:** `POST /api/facilities` or `PUT /api/facilities/{id}`

**User Role:** Admin/Manager

**Request Body:**
```json
{
  "name": "Swimming Pool",
  "type": "recreation",
  "capacity": 50,
  "currentOccupancy": 32,
  "status": "Available" | "Full" | "Closed",
  "openingHours": "6:00 AM - 10:00 PM",
  "amenities": ["Heated", "Lifeguard", "Towels"],
  "description": "Olympic-size heated pool",
  "staffId": "staff_123",
  "timestamp": "2026-03-02T10:30:00Z"
}
```

**Response:**
```json
{
  "success": true,
  "facilityId": "FAC-001",
  "message": "Facility created/updated successfully"
}
```

### 5.2 Create Membership Package
**Endpoint:** `POST /api/memberships/packages`

**User Role:** Admin/Manager

**Request Body:**
```json
{
  "name": "Gold Elite",
  "tier": "gold",
  "price": 399,
  "duration": 12,
  "durationUnit": "months",
  "pointsRequired": 5000,
  "benefits": [
    "20% discount on rooms",
    "Free breakfast",
    "Priority check-in",
    "Late checkout (2 PM)",
    "Complimentary spa access",
    "Free room upgrades"
  ],
  "category": "premium",
  "staffId": "staff_123",
  "timestamp": "2026-03-02T10:30:00Z"
}
```

**Membership Tiers:**
- `bronze`: Bronze ($99/3 months)
- `silver`: Silver ($199/6 months)
- `gold`: Gold Elite ($399/12 months)
- `platinum`: Platinum ($799/12 months)

**Response:**
```json
{
  "success": true,
  "packageId": "PKG-001",
  "message": "Membership package created successfully"
}
```

### 5.3 Enroll Member
**Endpoint:** `POST /api/memberships/enroll`

**User Role:** Staff/Admin

**Request Body:**
```json
{
  "guestId": "guest_123",
  "packageId": "PKG-001",
  "packageName": "Gold Elite",
  "tier": "gold",
  "startDate": "2026-03-02",
  "expiryDate": "2027-03-02",
  "points": 5000,
  "paymentMethod": "cash" | "momo" | "bank",
  "amount": 399,
  "staffId": "staff_123",
  "timestamp": "2026-03-02T10:30:00Z"
}
```

**Response:**
```json
{
  "success": true,
  "membershipId": "MEM-20260302-001",
  "memberNumber": "GOLD-123456",
  "message": "Membership enrolled successfully"
}
```

---

## 6. Reports & Analytics

### 6.1 Generate Report
**Endpoint:** `POST /api/reports/generate`

**User Role:** Manager/Admin

**Request Body:**
```json
{
  "reportType": "daily-revenue" | "monthly-revenue" | "room-occupancy" | "payment-methods",
  "startDate": "2026-03-01",
  "endDate": "2026-03-31",
  "filters": {
    "hotelId": "hotel_001",
    "department": "rooms" | "food" | "facilities" | "all"
  },
  "format": "pdf" | "excel" | "json",
  "staffId": "staff_123",
  "timestamp": "2026-03-02T10:30:00Z"
}
```

**Report Types:**
- `daily-revenue`: Daily revenue breakdown
- `monthly-revenue`: Monthly revenue summary
- `room-occupancy`: Room occupancy statistics
- `payment-methods`: Payment methods analysis

**Response:**
```json
{
  "success": true,
  "reportId": "RPT-20260302-001",
  "reportUrl": "https://api.hotel.com/reports/RPT-20260302-001.pdf",
  "data": {
    "totalRevenue": 45000,
    "roomRevenue": 30000,
    "serviceRevenue": 15000,
    "occupancyRate": 78,
    "averageRate": 150
  },
  "message": "Report generated successfully"
}
```

### 6.2 Analytics Dashboard Data
**Endpoint:** `GET /api/analytics/dashboard`

**User Role:** Manager/Admin

**Query Parameters:**
```
?period=today|week|month|year
&hotelId=hotel_001
```

**Response:**
```json
{
  "success": true,
  "data": {
    "occupancy": {
      "occupied": 78,
      "available": 22,
      "total": 100
    },
    "revenue": {
      "today": 5000,
      "week": 35000,
      "month": 150000,
      "breakdown": {
        "rooms": 100000,
        "facilities": 30000,
        "services": 20000
      }
    },
    "facilities": {
      "gym": {
        "current": 15,
        "capacity": 30,
        "peakHours": ["6-8 AM", "6-8 PM"]
      },
      "pool": {
        "current": 25,
        "capacity": 50,
        "peakHours": ["2-4 PM", "6-8 PM"]
      }
    },
    "memberships": {
      "total": 450,
      "active": 380,
      "goldPlus": 120,
      "totalPoints": 2250000
    }
  }
}
```

---

## Common Response Codes

### Success Codes
- `200 OK`: Request successful
- `201 Created`: Resource created successfully

### Error Codes
- `400 Bad Request`: Invalid request data
- `401 Unauthorized`: Authentication required
- `403 Forbidden`: Insufficient permissions
- `404 Not Found`: Resource not found
- `409 Conflict`: Resource conflict (e.g., room already booked)
- `500 Internal Server Error`: Server error

### Error Response Format
```json
{
  "success": false,
  "error": {
    "code": "INVALID_REQUEST",
    "message": "Room number is required",
    "field": "roomNumber"
  }
}
```

---

## Authentication

All API requests (except login) require authentication using JWT tokens:

**Header:**
```
Authorization: Bearer {jwt_token}
```

**Token Payload:**
```json
{
  "userId": "user_123",
  "role": "staff" | "guest" | "admin" | "manager",
  "hotelId": "hotel_001",
  "exp": 1709467200
}
```

---

## Role-Based Access Control (RBAC)

### Guest Role
- Can access: Room service, housekeeping, laundry, concierge, room booking, payments
- Cannot access: Staff functions, reports, facility management

### Staff Role
- Can access: Check-in, check-out, guest services, payments, basic reports
- Cannot access: Facility management, membership packages, analytics

### Admin Role
- Can access: All staff functions + facility management + membership management
- Cannot access: Some advanced analytics

### Manager Role
- Can access: All functions including advanced analytics and reports
- Full system access

---

## Data Validation Rules

### Room Numbers
- Format: Alphanumeric, 3-5 characters
- Example: "101", "A205", "PH1"

### Phone Numbers
- Format: International format with country code
- Example: "+256772123456"

### Email Addresses
- Format: Valid email format
- Example: "user@example.com"

### Dates
- Format: ISO 8601 (YYYY-MM-DD)
- Example: "2026-03-02"

### Timestamps
- Format: ISO 8601 with timezone
- Example: "2026-03-02T10:30:00Z"

### Amounts
- Format: Decimal number with 2 decimal places
- Example: 450.00

---

## Database Schema Recommendations

### Users Table
```sql
- id (UUID, Primary Key)
- name (VARCHAR)
- email (VARCHAR, Unique)
- password_hash (VARCHAR)
- role (ENUM: staff, guest, admin, manager)
- hotel_id (UUID, Foreign Key)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

### Bookings Table
```sql
- id (UUID, Primary Key)
- booking_number (VARCHAR, Unique)
- room_id (UUID, Foreign Key)
- guest_id (UUID, Foreign Key)
- check_in_date (DATE)
- check_out_date (DATE)
- guests_count (INTEGER)
- total_amount (DECIMAL)
- status (ENUM: pending, confirmed, checked_in, checked_out, cancelled)
- created_at (TIMESTAMP)
```

### Payments Table
```sql
- id (UUID, Primary Key)
- transaction_id (VARCHAR, Unique)
- booking_id (UUID, Foreign Key)
- amount (DECIMAL)
- method (ENUM: cash, momo, bank)
- status (ENUM: pending, completed, failed)
- metadata (JSON)
- created_at (TIMESTAMP)
```

### Service Requests Table
```sql
- id (UUID, Primary Key)
- request_number (VARCHAR, Unique)
- room_number (VARCHAR)
- service_type (ENUM: room_service, housekeeping, laundry, concierge)
- details (JSON)
- status (ENUM: pending, in_progress, completed, cancelled)
- urgency (ENUM: low, normal, urgent)
- created_at (TIMESTAMP)
- completed_at (TIMESTAMP)
```

### Facilities Table
```sql
- id (UUID, Primary Key)
- name (VARCHAR)
- type (VARCHAR)
- capacity (INTEGER)
- current_occupancy (INTEGER)
- status (ENUM: available, full, closed)
- opening_hours (VARCHAR)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

### Memberships Table
```sql
- id (UUID, Primary Key)
- member_number (VARCHAR, Unique)
- guest_id (UUID, Foreign Key)
- package_id (UUID, Foreign Key)
- tier (ENUM: bronze, silver, gold, platinum)
- points (INTEGER)
- start_date (DATE)
- expiry_date (DATE)
- status (ENUM: active, expired, cancelled)
- created_at (TIMESTAMP)
```

---

## Notes for Backend Developer

1. **Timestamps**: All timestamps should be stored in UTC and converted to local timezone on the frontend.

2. **Validation**: Implement server-side validation for all inputs to prevent invalid data.

3. **Idempotency**: Payment and booking endpoints should be idempotent to prevent duplicate transactions.

4. **Audit Trail**: Log all critical operations (payments, bookings, check-ins/outs) for audit purposes.

5. **Rate Limiting**: Implement rate limiting on API endpoints to prevent abuse.

6. **Pagination**: Implement pagination for list endpoints (bookings, payments, reports).

7. **Search & Filters**: Support search and filtering on list endpoints.

8. **Webhooks**: Consider implementing webhooks for real-time updates (payment status, booking confirmations).

9. **File Uploads**: Support file uploads for guest ID documents during check-in.

10. **Notifications**: Implement notification system for:
    - Booking confirmations
    - Payment receipts
    - Service request updates
    - Membership expiry reminders

---

## Contact & Support

For questions or clarifications about this API documentation, please contact the frontend development team.

**Last Updated:** March 2, 2026
**Version:** 1.0
