import { createClerkClient } from '@clerk/backend'
import { z } from 'zod'
import { clerkAuth } from '../middlewares/auth.middleware'
import { USER_ROLES, getRolePermissions } from '../constants/roles'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { emitEvent } from '../utils/emit'

/**
 * Require Clinic Management Permission
 * Only SYSTEM_ADMIN or CLINIC_OWNER
 */
const requireClinicManagement = async (req: any, ctx: any, next: any) => {
  if (!req.user) {
    return {
      status: 401,
      body: { error: 'Unauthorized' },
    }
  }

  const allowedRoles = [USER_ROLES.SYSTEM_ADMIN, USER_ROLES.CLINIC_OWNER]
  if (!allowedRoles.includes(req.user.role)) {
    return {
      status: 403,
      body: {
        error: 'Forbidden',
        message: 'Clinic management access required',
        requiredRoles: allowedRoles,
        currentRole: req.user.role,
      },
    }
  }

  return await next()
}

/**
 * Update User Role and Clinic Assignment
 * SYSTEM_ADMIN and CLINIC_OWNER can manage user roles
 */
const updateUserSchema = z.object({
  role: z.enum([
    USER_ROLES.SYSTEM_ADMIN,
    USER_ROLES.CLINIC_OWNER,
    USER_ROLES.VET,
    USER_ROLES.RECEPTIONIST,
    USER_ROLES.PET_OWNER,
  ]),
  clinicId: z.string().optional(),
  clinicIds: z.array(z.string()).optional(), // For users managing multiple clinics
  banned: z.boolean().optional(), // Ban/unban user
})

export const config = {
  name: 'UpdateUserRole',
  type: 'api',
  method: 'PATCH',
  path: '/auth/users/:userId',
  middleware: [clerkAuth, requireClinicManagement],
  bodySchema: updateUserSchema,
  emits: ['user.role_updated'],
}

export const handler: Handlers['UpdateUserRole'] = async (req, { emit, logger }) => {
  const { body, pathParams, user } = req as AuthenticatedRequest<typeof req.body>
  const clerkClient = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY! })
  const { userId } = pathParams
  const { role, clinicId, clinicIds, banned } = body

  try {
    // Get target user first
    const targetUser = await clerkClient.users.getUser(userId)
    const currentMeta = (targetUser.publicMetadata || {}) as any

    // SYSTEM_ADMIN can update anyone
    // CLINIC_OWNER can only update users in their clinic(s)
    if (user.role !== USER_ROLES.SYSTEM_ADMIN) {
      const targetClinicId = clinicId || currentMeta.clinicId
      if (targetClinicId && !user.clinicIds?.includes(targetClinicId)) {
        return {
          status: 403,
          body: {
            error: 'Forbidden',
            message: 'You can only update users in your clinic',
          },
        }
      }
    }

    // Build updated metadata
    const publicMetadata: any = {
      ...currentMeta,
      role,
    }

    if (clinicId !== undefined) {
      publicMetadata.clinicId = clinicId
    }

    if (clinicIds !== undefined) {
      publicMetadata.clinicIds = clinicIds
    }

    if (banned !== undefined) {
      publicMetadata.banned = banned
    }

    // Update user metadata in Clerk
    const updatedUser = await clerkClient.users.updateUserMetadata(userId, {
      publicMetadata,
    })

    logger.info('User role updated', {
      userId,
      updatedBy: user.id,
      newRole: role,
      clinicId,
    })

    // Emit event
    await emitEvent(emit, {
      topic: 'user.role_updated',
      data: {
        userId,
        updatedBy: user.id,
        oldRole: currentMeta.role,
        newRole: role,
        clinicId: publicMetadata.clinicId,
        banned: publicMetadata.banned,
      },
    })

    return {
      status: 200,
      body: {
        success: true,
        message: 'User updated successfully',
        user: {
          id: updatedUser.id,
          email: updatedUser.emailAddresses[0]?.emailAddress,
          role,
          clinicId: publicMetadata.clinicId,
          clinicIds: publicMetadata.clinicIds,
          banned: publicMetadata.banned || false,
          permissions: getRolePermissions(role),
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update user'
    logger.error('Error updating user:', {
      error: message,
      userId,
    })
    
    return {
      status: 400,
      body: {
        success: false,
        error: message,
      },
    }
  }
}
