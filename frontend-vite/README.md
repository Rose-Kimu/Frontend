# Hotel Management System - Frontend (Vite)

A comprehensive hotel management system built with Vite, React, TypeScript, and Tailwind CSS with full Role-Based Access Control (RBAC).

## Features

Based on client requirements with complete RBAC implementation:

### Core Functionality

1. **Guest Check-in**
   - Record guest information (name, phone, email, ID)
   - Assign rooms with rates
   - Record payment method and advance payments
   - Automatic guest folio creation

2. **Guest Check-out**
   - Calculate nights stayed and room charges
   - Add all extra services (food, beverages, laundry)
   - Deduct advance payments
   - Display outstanding balance
   - Generate invoice/receipt
   - Change room status to Available

3. **Room Management**
   - Room status: Occupied, Available, Reserved, Under Cleaning, Under Maintenance
   - Add/Edit/Delete rooms (Manager/Admin only)
   - View room inventory

4. **Reservation Management**
   - Record advance bookings
   - Display arrival and departure dates
   - Link reservations to check-in
   - Identify reserved rooms

5. **Services Management**
   - Track room services (Food, Laundry, Spa, Transport)
   - Record service charges
   - Automatic billing integration

6. **Billing & Invoices**
   - Generate invoices
   - Track payments (Cash, Mobile Money, Bank, Credit Card)
   - View outstanding balances
   - Payment history

7. **Housekeeping**
   - Assign cleaning tasks
   - Track task status (Pending, In Progress, Completed)
   - Priority management

8. **Maintenance**
   - Report maintenance issues
   - Track repair requests
   - Priority levels (Low, Normal, High, Urgent)

9. **Employee Management**
   - Add/Edit/Remove employees (Manager/Admin only)
   - Assign roles and departments
   - Track employee status

10. **Reports Dashboard**
    - Daily revenue reports
    - Monthly revenue reports
    - Room occupancy reports
    - Payment method reports

11. **Guest Portal**
    - View booking details
    - Request services
    - View billing
    - Order room service

## Role-Based Access Control (RBAC)

### User Roles & Permissions

#### 1. Receptionist
**Access:**
- Dashboard (view)
- Check-In (create, view)
- Check-Out (create, view)
- Rooms (view only)
- Reservations (create, view, modify)
- Services (create, view)
- Billing (view)
- Housekeeping (create, view, modify)
- Maintenance (create, view)

**Typical Tasks:**
- Check guests in and out
- Make reservations
- Process payments
- Request housekeeping and maintenance

#### 2. Manager
**Access:**
- Full access to all modules
- Dashboard (view)
- Check-In (create, view)
- Check-Out (create, view)
- Rooms (create, view, modify, delete)
- Reservations (create, view, modify, delete)
- Services (create, view)
- Billing (create, view, modify)
- Housekeeping (create, view, modify)
- Maintenance (create, view, modify)
- Employees (create, view, modify, delete)
- Reports (view all)

**Typical Tasks:**
- Oversee all operations
- Manage staff
- View reports and analytics
- Approve major decisions

#### 3. Accountant
**Access:**
- Dashboard (view)
- Rooms (view only)
- Reservations (view only)
- Services (view only)
- Billing (create, view, modify)
- Reports (view all)

**Typical Tasks:**
- Manage billing and invoices
- Generate financial reports
- Track revenue
- Monitor payments

#### 4. Admin
**Access:**
- Full system access
- All CRUD operations on all modules
- Employee management
- System configuration

**Typical Tasks:**
- System administration
- User management
- Full operational control

#### 5. Guest
**Access:**
- Guest Portal only
- View booking details
- Request services
- View billing
- Order room service

**Typical Tasks:**
- View stay information
- Request services
- Check billing

## Tech Stack

- **Vite** - Fast build tool and dev server
- **React 18** - UI library
- **TypeScript** - Type safety
- **React Router** - Navigation with protected routes
- **Tailwind CSS** - Styling
- **Axios** - API calls (ready for backend integration)
- **React Icons** - Icon library
- **date-fns** - Date utilities

## Getting Started

### Install Dependencies

\`\`\`bash
npm install
\`\`\`

### Run Development Server

\`\`\`bash
npm run dev
\`\`\`

The app will be available at `http://localhost:3000`

### Build for Production

\`\`\`bash
npm run build
\`\`\`

### Preview Production Build

\`\`\`bash
npm run preview
\`\`\`

## Test Accounts

Use these credentials to test different roles:

| Email | Role | Access Level |
|-------|------|--------------|
| receptionist@hotel.com | Receptionist | Front desk operations |
| manager@hotel.com | Manager | Full access |
| accountant@hotel.com | Accountant | Billing & Reports |
| admin@hotel.com | Admin | Full system access |
| guest@hotel.com | Guest | Guest portal only |

**Password:** any (for testing)

## Project Structure

\`\`\`
src/
├── components/          # Reusable components
│   ├── Layout.tsx      # Main staff layout with navigation
│   ├── GuestLayout.tsx # Guest portal layout
│   ├── ProtectedRoute.tsx # Route protection with RBAC
│   ├── Button.tsx      # Reusable button component
│   ├── Input.tsx       # Reusable input component
│   └── Select.tsx      # Reusable select component
├── pages/              # Page components
│   ├── Login.tsx       # Login page
│   ├── Dashboard.tsx   # Main dashboard
│   ├── CheckIn.tsx     # Guest check-in
│   ├── CheckOut.tsx    # Guest check-out
│   ├── RoomManagement.tsx # Room inventory
│   ├── Reservations.tsx   # Booking management
│   ├── Services.tsx    # Service tracking
│   ├── Billing.tsx     # Billing & invoices
│   ├── Housekeeping.tsx # Cleaning tasks
│   ├── Maintenance.tsx # Maintenance requests
│   ├── Employees.tsx   # Staff management
│   ├── Reports.tsx     # Analytics & reports
│   ├── GuestPortal.tsx # Guest self-service
│   └── Unauthorized.tsx # Access denied page
├── context/            # React context
│   └── AuthContext.tsx # Authentication & user state
├── utils/              # Utility functions
│   └── permissions.ts  # RBAC configuration
├── types/              # TypeScript types
│   └── index.ts        # Type definitions
├── App.tsx             # Main app with routing
├── main.tsx            # Entry point
└── index.css           # Global styles
\`\`\`

## API Integration

The frontend is configured to proxy API requests to `http://localhost:8000/api`. Update the backend URL in `vite.config.ts` if needed.

All pages are ready for backend integration with proper data structures and API call placeholders.

## Key Features

### Security
- Protected routes with RBAC
- Role-based UI rendering
- Automatic redirection for unauthorized access
- Session management

### User Experience
- Responsive design (mobile, tablet, desktop)
- Intuitive navigation grouped by function
- Role-specific interfaces
- Real-time permission checks

### Design System
- Consistent color palette
- Manrope font family
- Reusable components
- Professional UI matching Olympic Hotel brand

## Next Steps

1. Connect to backend API endpoints
2. Implement real authentication
3. Add form validation
4. Implement real-time updates (WebSockets)
5. Add error handling and loading states
6. Implement audit trail functionality
7. Add data export features
8. Implement notifications system

## Notes

- All services are automatically added to guest accounts
- The system generates invoices/receipts for payments
- Room status changes automatically on check-out
- Advance payments are tracked and deducted from final bills
- Each role sees only the features they have permission to access
- Guest portal is completely separate from staff interface
