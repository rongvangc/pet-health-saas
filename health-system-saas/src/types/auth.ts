import type { ApiRequest } from 'motia'
import type { UserRole } from '../constants/roles'

export interface AuthenticatedUser {
  id: string // Clerk user ID
  dbId?: string // Database User.id (set by auth middleware after sync)
  email?: string
  emailVerified?: boolean
  phoneNumber?: string
  firstName?: string
  lastName?: string
  imageUrl?: string
  role: UserRole
  isStaff?: boolean
  clinicId?: string
  clinicIds?: string[]
  organizationId?: string
  organizationRole?: string
  banned?: boolean
  createdAt?: string
  lastLoginAt?: string
  permissions: string[]
}

export type AuthenticatedRequest<TBody = unknown> = ApiRequest<TBody> & {
  user: AuthenticatedUser
}
