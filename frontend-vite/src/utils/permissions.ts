// Role-Based Access Control (RBAC) Configuration
// Based on client requirements: Receptionist, Manager, Accountant, Guest, Housekeeper, Chef

export type UserRole = 
  | 'Receptionist' 
  | 'Manager' 
  | 'Accountant' 
  | 'Admin' 
  | 'Guest'
  | 'Housekeeper'
  | 'Chef'

export type PermissionAction = 'CREATE' | 'LIST' | 'MODIFY' | 'DELETE' | 'VIEW_REPORTS' | 'APPROVE'

export const PERMISSIONS = {
  Dashboard: {
    LIST: ['Receptionist', 'Manager', 'Accountant', 'Admin', 'Chef', 'Housekeeper'],
  },
  CheckIn: {
    CREATE: ['Receptionist', 'Manager', 'Admin'],
    LIST: ['Receptionist', 'Manager', 'Accountant', 'Admin'],
  },
  CheckOut: {
    CREATE: ['Receptionist', 'Manager', 'Admin'],
    LIST: ['Receptionist', 'Manager', 'Accountant', 'Admin'],
  },
  Rooms: {
    CREATE: ['Manager', 'Admin'],
    LIST: ['Receptionist', 'Manager', 'Accountant', 'Admin'],
    MODIFY: ['Manager', 'Admin'],
    DELETE: ['Manager', 'Admin'],
  },
  Reservations: {
    CREATE: ['Receptionist', 'Manager', 'Admin'],
    LIST: ['Receptionist', 'Manager', 'Accountant', 'Admin'],
    MODIFY: ['Receptionist', 'Manager', 'Admin'],
    DELETE: ['Manager', 'Admin'],
  },
  Reports: {
    LIST: ['Manager', 'Accountant', 'Admin'],
    VIEW_REPORTS: ['Manager', 'Accountant', 'Admin'],
  },
  Analytics: {
    LIST: ['Manager', 'Accountant', 'Admin'],
    VIEW_REPORTS: ['Manager', 'Accountant', 'Admin'],
  },
  AdvancePayment: {
    CREATE: ['Receptionist', 'Manager', 'Accountant', 'Admin'],
    LIST: ['Receptionist', 'Manager', 'Accountant', 'Admin'],
  },
  Services: {
    CREATE: ['Receptionist', 'Manager', 'Admin'],
    LIST: ['Receptionist', 'Manager', 'Accountant', 'Admin'],
  },
  Billing: {
    CREATE: ['Receptionist', 'Manager', 'Accountant', 'Admin'],
    LIST: ['Receptionist', 'Manager', 'Accountant', 'Admin'],
    MODIFY: ['Manager', 'Accountant', 'Admin'],
  },
  Employees: {
    CREATE: ['Manager', 'Admin'],
    LIST: ['Manager', 'Admin'],
    MODIFY: ['Manager', 'Admin'],
    DELETE: ['Admin'],
  },
  Housekeeping: {
    CREATE: ['Receptionist', 'Manager', 'Admin', 'Housekeeper'],
    LIST: ['Receptionist', 'Manager', 'Admin', 'Housekeeper'],
    MODIFY: ['Receptionist', 'Manager', 'Admin', 'Housekeeper'],
  },
  Maintenance: {
    CREATE: ['Receptionist', 'Manager', 'Admin', 'Housekeeper'],
    LIST: ['Receptionist', 'Manager', 'Admin', 'Housekeeper'],
    MODIFY: ['Manager', 'Admin', 'Housekeeper'],
  },
  GuestPortal: {
    LIST: ['Guest'],
    CREATE: ['Guest'],
  },
  GuestServices: {
    CREATE: ['Guest', 'Receptionist', 'Manager', 'Admin', 'Chef', 'Housekeeper'],
    LIST: ['Guest', 'Receptionist', 'Manager', 'Admin', 'Chef', 'Housekeeper'],
  },
  BookRoom: {
    CREATE: ['Guest'],
    LIST: ['Guest'],
  },
  Inventory: {
    CREATE: ['Manager', 'Admin', 'Chef'],
    LIST: ['Manager', 'Accountant', 'Admin', 'Chef'],
    MODIFY: ['Manager', 'Admin', 'Chef'],
  },
  Audit: {
    LIST: ['Manager', 'Accountant', 'Admin'],
  },
  Facilities: {
    CREATE: ['Manager', 'Admin'],
    MODIFY: ['Manager', 'Admin'],
    LIST: ['Receptionist', 'Manager', 'Accountant', 'Admin'],
  },
  Memberships: {
    CREATE: ['Manager', 'Admin'],
    LIST: ['Receptionist', 'Manager', 'Accountant', 'Admin'],
  },
} as const

export type PermissionModule = keyof typeof PERMISSIONS

// Check if user has permission for a specific action on a module
export const hasPermission = (
  module: PermissionModule,
  action: PermissionAction,
  userRole?: UserRole
): boolean => {
  if (!userRole) return false
  
  const modulePermissions = PERMISSIONS[module]
  if (!modulePermissions) return false
  
  const allowedRoles = modulePermissions[action as keyof typeof modulePermissions]
  if (!allowedRoles) return false
  
  return (allowedRoles as readonly string[]).includes(userRole)
}

// Map routes to permission modules
const ROUTE_TO_MODULE: Record<string, PermissionModule> = {
  '/dashboard': 'Dashboard',
  '/check-in': 'CheckIn',
  '/check-out': 'CheckOut',
  '/rooms': 'Rooms',
  '/reservations': 'Reservations',
  '/reports': 'Reports',
  '/analytics': 'Analytics',
  '/billing': 'Billing',
  '/services': 'Services',
  '/employees': 'Employees',
  '/housekeeping': 'Housekeeping',
  '/maintenance': 'Maintenance',
  '/guest/portal': 'GuestPortal',
  '/guest-services': 'GuestServices',
  '/guest/book-room': 'BookRoom',
  '/inventory': 'Inventory',
  '/audit': 'Audit',
}

// Check if user can access a route
export const canAccessRoute = (pathname: string, userRole?: UserRole): boolean => {
  const module = ROUTE_TO_MODULE[pathname]
  if (!module) return true // Allow access to unknown routes
  
  return hasPermission(module, 'LIST', userRole)
}

// Check if user can perform an action
export const canPerformAction = (
  module: PermissionModule,
  action: PermissionAction,
  userRole?: UserRole
): boolean => {
  return hasPermission(module, action, userRole)
}
