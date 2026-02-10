/**
 * User Roles & Permissions for Multi-Tenant SaaS
 * 
 * Architecture:
 * - Web Portal: ALL ROLES can login
 * - Mobile App: ALL ROLES can login  
 * - Backend: Platform-agnostic (doesn't care about web vs mobile)
 * - Frontend: Renders different UI based on role
 * 
 * Role Hierarchy (highest to lowest):
 * 1. SYSTEM_ADMIN - Manages entire platform, multiple clinics
 * 2. CLINIC_OWNER - Manages own clinic(s), staff, settings
 * 3. VET - Veterinarian, medical operations, diagnoses
 * 4. RECEPTIONIST - Front desk, appointments, billing
 * 5. PET_OWNER - Pet owner, book appointments, view pet records
 */

export const USER_ROLES = {
  SYSTEM_ADMIN: 'SYSTEM_ADMIN',
  CLINIC_OWNER: 'CLINIC_OWNER',
  VET: 'VET',
  RECEPTIONIST: 'RECEPTIONIST',
  PET_OWNER: 'PET_OWNER',
} as const

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES]

/**
 * All available roles
 */
export const ALL_ROLES = Object.values(USER_ROLES)

/**
 * Staff roles (can use admin portal + mobile app)
 */
export const STAFF_ROLES = [
  USER_ROLES.SYSTEM_ADMIN,
  USER_ROLES.CLINIC_OWNER,
  USER_ROLES.VET,
  USER_ROLES.RECEPTIONIST,
] as const

/**
 * Medical staff roles (can write prescriptions and medical records)
 */
export const MEDICAL_STAFF_ROLES = [USER_ROLES.VET] as const

/**
 * Clinical management roles (can manage clinic and staff)
 */
export const CLINIC_MANAGEMENT_ROLES = [USER_ROLES.SYSTEM_ADMIN, USER_ROLES.CLINIC_OWNER] as const

/**
 * Roles that can manage appointments
 */
export const APPOINTMENT_MANAGEMENT_ROLES = [USER_ROLES.VET, USER_ROLES.RECEPTIONIST] as const

/**
 * Role hierarchy levels (lower = more authority)
 */
const ROLE_HIERARCHY: Record<UserRole, number> = {
  [USER_ROLES.SYSTEM_ADMIN]: 1,
  [USER_ROLES.CLINIC_OWNER]: 2,
  [USER_ROLES.VET]: 3,
  [USER_ROLES.RECEPTIONIST]: 4,
  [USER_ROLES.PET_OWNER]: 5,
}

/**
 * Get role hierarchy level
 */
function roleLevel(role: UserRole): number {
  return ROLE_HIERARCHY[role] || 999
}

/**
 * Check if a role has higher or equal authority than another role
 */
export function hasRoleAuthority(userRole: UserRole, requiredRole: UserRole): boolean {
  return roleLevel(userRole) <= roleLevel(requiredRole)
}

/**
 * Permission Definitions
 * Maps each permission to roles that have it
 */
export const PERMISSIONS = {
  // System-level (platform management)
  MANAGE_SYSTEM: ['SYSTEM_ADMIN'],
  VIEW_ALL_CLINICS: ['SYSTEM_ADMIN'],
  CREATE_CLINIC: ['SYSTEM_ADMIN'],
  DELETE_CLINIC: ['SYSTEM_ADMIN'],
  
  // Clinic management
  MANAGE_CLINIC: ['SYSTEM_ADMIN', 'CLINIC_OWNER'],
  MANAGE_STAFF: ['SYSTEM_ADMIN', 'CLINIC_OWNER'],
  VIEW_CLINIC_ANALYTICS: ['SYSTEM_ADMIN', 'CLINIC_OWNER', 'VET'],
  MANAGE_CLINIC_SETTINGS: ['SYSTEM_ADMIN', 'CLINIC_OWNER'],
  
  // Medical operations
  PRESCRIBE_MEDICATION: ['VET'],
  DIAGNOSE: ['VET'],
  WRITE_MEDICAL_RECORDS: ['VET'],
  VIEW_MEDICAL_RECORDS: ['VET', 'RECEPTIONIST'],
  UPDATE_MEDICAL_RECORDS: ['VET'],
  
  // Appointment management
  MANAGE_APPOINTMENTS: ['VET', 'RECEPTIONIST'],
  VIEW_APPOINTMENTS: ['VET', 'RECEPTIONIST', 'PET_OWNER'],
  BOOK_APPOINTMENT: ['PET_OWNER', 'RECEPTIONIST'],
  CANCEL_APPOINTMENT: ['VET', 'RECEPTIONIST', 'PET_OWNER'],
  RESCHEDULE_APPOINTMENT: ['VET', 'RECEPTIONIST', 'PET_OWNER'],
  
  // Pet management
  MANAGE_ALL_PETS: ['VET', 'RECEPTIONIST'],
  MANAGE_OWN_PETS: ['PET_OWNER'],
  VIEW_PET_RECORDS: ['VET', 'RECEPTIONIST', 'PET_OWNER'],
  ADD_PET: ['PET_OWNER'],
  
  // Billing & Payments
  MANAGE_BILLING: ['CLINIC_OWNER', 'RECEPTIONIST'],
  VIEW_ALL_INVOICES: ['CLINIC_OWNER', 'RECEPTIONIST'],
  VIEW_OWN_BILLING: ['PET_OWNER'],
  PROCESS_PAYMENTS: ['RECEPTIONIST'],
  
  // Staff management
  ADD_STAFF: ['SYSTEM_ADMIN', 'CLINIC_OWNER'],
  REMOVE_STAFF: ['SYSTEM_ADMIN', 'CLINIC_OWNER'],
  UPDATE_STAFF_ROLES: ['SYSTEM_ADMIN', 'CLINIC_OWNER'],
} as const

/**
 * Get all permissions for a given role
 */
export function getRolePermissions(role: UserRole): string[] {
  const permissions: string[] = []
  
  for (const [permission, allowedRoles] of Object.entries(PERMISSIONS)) {
    if ((allowedRoles as readonly UserRole[]).includes(role)) {
      permissions.push(permission)
    }
  }
  
  return permissions
}

/**
 * Check if a role has a specific permission
 */
export function hasPermission(role: UserRole, permission: string): boolean {
  const rolePermissions = getRolePermissions(role)
  return rolePermissions.includes(permission)
}

/**
 * Check if user is staff (can use admin portal + mobile features)
 */
export function isStaffRole(role: UserRole): boolean {
  return (STAFF_ROLES as readonly string[]).includes(role)
}

/**
 * Check if user is system admin
 */
export function isSystemAdmin(role: UserRole): boolean {
  return role === USER_ROLES.SYSTEM_ADMIN
}

/**
 * Check if user is clinic owner or higher
 */
export function isClinicOwner(role: UserRole): boolean {
  return role === USER_ROLES.CLINIC_OWNER || isSystemAdmin(role)
}

/**
 * Check if user is medical staff (can write prescriptions)
 */
export function isMedicalStaff(role: UserRole): boolean {
  return role === USER_ROLES.VET
}

/**
 * User types for different access levels
 */
export const USER_TYPES = {
  ADMIN_PORTAL: 'ADMIN_PORTAL',
  PET_OWNER: 'PET_OWNER',
} as const

export type UserType = (typeof USER_TYPES)[keyof typeof USER_TYPES]

/**
 * Get user type from role
 */
export function getUserType(role: UserRole): UserType {
  return isStaffRole(role) ? USER_TYPES.ADMIN_PORTAL : USER_TYPES.PET_OWNER
}
