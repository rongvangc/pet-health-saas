import { clerkAuth } from '../middlewares/auth.middleware'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { subscriptionService } from '../services/subscriptions/index.js'

/**
 * Get Current User Profile
 * Returns authenticated user's complete information with permissions
 */
export const config = {
  name: 'GetCurrentUser',
  type: 'api',
  method: 'GET',
  path: '/auth/me',
  middleware: [clerkAuth],
  emits: [],
}

export const handler: Handlers['GetCurrentUser'] = async (req) => {
  const { user } = req as AuthenticatedRequest
  // Get subscription info via service
  const subscriptionData = await subscriptionService.getSubscription(user.id);

  return {
    status: 200,
    body: {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        emailVerified: user.emailVerified,
        phoneNumber: user.phoneNumber,
        
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: [user.firstName, user.lastName].filter(Boolean).join(' '),
        imageUrl: user.imageUrl,
        
        role: user.role,
        permissions: user.permissions,
        isStaff: user.isStaff,
        
        clinicId: user.clinicId,
        clinicIds: user.clinicIds,
        organizationId: user.organizationId,
        organizationRole: user.organizationRole,
        
        banned: user.banned,
        createdAt: user.createdAt,
        lastLoginAt: user.lastLoginAt,
      },
      subscription: subscriptionData?.subscription || null,
    },
  }
}
