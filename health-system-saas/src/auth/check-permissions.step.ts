import { z } from 'zod'
import { clerkAuth } from '../middlewares/auth.middleware'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'

/**
 * Check Permissions Endpoint
 * Checks if user has specific permission(s)
 */
export const config = {
  name: 'CheckPermissions',
  type: 'api',
  method: 'POST',
  path: '/auth/check-permissions',
  middleware: [clerkAuth],
  bodySchema: z.object({
    permissions: z.array(z.string()).min(1), // Array of permissions to check
    requireAll: z.boolean().optional(), // If true, user must have ALL permissions
  }),
  emits: [],
}

export const handler: Handlers['CheckPermissions'] = async (req) => {
  const { user, body } = req as AuthenticatedRequest<{ permissions: string[]; requireAll?: boolean }>
  const { permissions: requiredPermissions, requireAll = false } = body

  // Check permissions
  let hasAccess: boolean
  const userPermissions = user.permissions || []

  if (requireAll) {
    // User must have ALL permissions
    hasAccess = requiredPermissions.every((perm: string) => 
      userPermissions.includes(perm)
    )
  } else {
    // User must have ANY of the permissions
    hasAccess = requiredPermissions.some((perm: string) => 
      userPermissions.includes(perm)
    )
  }

  // Find which permissions user has/doesn't have
  const grantedPermissions = requiredPermissions.filter((perm: string) => 
    userPermissions.includes(perm)
  )
  
  const missingPermissions = requiredPermissions.filter((perm: string) => 
    !userPermissions.includes(perm)
  )

  return {
    status: 200,
    body: {
      success: true,
      hasAccess,
      user: {
        id: user.id,
        role: user.role,
        isStaff: user.isStaff,
      },
      permissions: {
        required: requiredPermissions,
        requireAll,
        granted: grantedPermissions,
        missing: missingPermissions,
        all: userPermissions,
      },
    },
  }
}
