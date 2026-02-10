import { z } from 'zod'
import { createClerkClient } from '@clerk/backend'
import { clerkAuth } from '../middlewares/auth.middleware'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'

/**
 * List Organization Members (Clinic Staff)
 * Returns all users in the authenticated user's organization/clinic
 */
const listMembersSchema = z.object({
  limit: z.number().min(1).max(100).optional().default(20),
  offset: z.number().min(0).optional().default(0),
})

export const config = {
  name: 'ListOrgMembers',
  type: 'api',
  method: 'GET',
  path: '/auth/organization/members',
  middleware: [clerkAuth],
  emits: [],
}

export const handler: Handlers['ListOrgMembers'] = async (req) => {
  const { user, queryParams } = req as AuthenticatedRequest
  const clerkClient = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY! })
  
  if (!user.organizationId) {
    return {
      status: 200,
      body: {
        success: true,
        members: [],
        total: 0,
        message: 'User is not part of an organization',
      },
    }
  }

  try {
    const query = queryParams || {}
    const limit = parseInt(query.limit as string) || 20
    const offset = parseInt(query.offset as string) || 0

    // Get organization members from Clerk
    const membersList = await clerkClient.organizations.getOrganizationMembershipList({
      organizationId: user.organizationId,
      limit,
      offset,
    })

    const members = membersList.data.map((membership: any) => ({
      id: membership.publicUserData.userId,
      email: membership.publicUserData.identifier,
      firstName: membership.publicUserData.firstName,
      lastName: membership.publicUserData.lastName,
      imageUrl: membership.publicUserData.imageUrl,
      role: membership.role,
      joinedAt: membership.createdAt,
    }))

    return {
      status: 200,
      body: {
        success: true,
        members,
        total: membersList.totalCount,
        limit,
        offset,
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch members'
    console.error('Error fetching organization members:', error)
    return {
      status: 500,
      body: { error: 'Internal Server Error', message },
    }
  }
}
