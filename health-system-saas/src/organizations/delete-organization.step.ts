import { z } from 'zod'
import type { Handlers } from 'motia'
import { createClerkClient } from '@clerk/backend'
import { organizationService } from '../services/organizations/index.js'

export const config = {
  type: 'api' as const,
  name: 'DeleteOrganization',
  method: 'DELETE' as const,
  path: '/organizations/:orgId',
  description: 'Delete organization and decrement subscription count',
  emits: [],
  
  bodySchema: z.object({}),
  
  responseSchema: {
    200: z.object({
      success: z.boolean(),
      message: z.string(),
      subscription: z.object({
        currentOrgCount: z.number(),
        remainingSlots: z.number(),
      }),
    }),
  },
}

export const handler = (async (req: any, { logger }: any) => {
  const authHeader = req.headers.authorization
  const token = (Array.isArray(authHeader) ? authHeader[0] : authHeader)?.replace('Bearer ', '')
  
  if (!token) {
    return {
      status: 401,
      body: { error: 'Unauthorized' },
    }
  }

  try {
    // Placeholder - in production, extract from JWT payload
    const clerkUserId = (req as any).user?.clerkId || 'unknown'

    const { orgId } = req.pathParams

    const result = await organizationService.deleteOrganization(clerkUserId, orgId)

    return {
      status: 200,
      body: result,
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete organization'
    logger.error('Delete organization error:', error)
    
    if (message.includes('not found')) {
      return {
        status: 404,
        body: { error: message },
      }
    }

    if (message.includes('Forbidden') || message.includes('not the owner')) {
      return {
        status: 403,
        body: { error: message },
      }
    }

    if (message.includes('Cannot delete') && (error as any).clinicsCount) {
      return {
        status: 400,
        body: { error: message, clinicsCount: (error as any).clinicsCount },
      }
    }

    return {
      status: 500,
      body: { error: 'Failed to delete organization', details: message },
    }
  }
}) as any
