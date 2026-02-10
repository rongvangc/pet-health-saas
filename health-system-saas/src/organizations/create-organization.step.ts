import { z } from 'zod'
import type { Handlers } from 'motia'
import { createClerkClient } from '@clerk/backend'
import { organizationService } from '../services/organizations/index.js'

export const config = {
  type: 'api' as const,
  name: 'CreateOrganization',
  method: 'POST' as const,
  path: '/organizations/create',
  description: 'Create new organization with subscription limit check',
  emits: [],
  
  bodySchema: z.object({
    name: z.string().min(1).max(100),
    slug: z.string().min(1).max(50).regex(/^[a-z0-9-]+$/),
  }),
  
  responseSchema: {
    201: z.object({
      organization: z.object({
        id: z.string(),
        clerkOrgId: z.string(),
        name: z.string(),
        slug: z.string(),
      }),
      subscription: z.object({
        plan: z.enum(['FREE', 'BUSINESS', 'ENTERPRISE']),
        currentOrgCount: z.number(),
        maxOrganizations: z.number(),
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
    // Note: Clerk client doesn't have verifyToken - this should be done in middleware
    // For now, use the token directly or implement custom JWT verification
    // const jwtPayload = await clerk.verifyToken(token)
    // const clerkUserId = jwtPayload.sub
    
    // Placeholder - in production, extract from JWT payload
    const clerkUserId = (req as any).user?.clerkId || 'unknown'

    const result = await organizationService.createOrganization(clerkUserId, {
      name: req.body.name,
      slug: req.body.slug,
    })

    return {
      status: 201,
      body: result,
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create organization'
    logger.error('Create organization error:', error)
    
    if ((error as any).cause === 'PAYMENT_REQUIRED') {
      return {
        status: 402,
        body: { error: message },
      }
    }

    if ((error as any).cause === 'LIMIT_REACHED') {
      const err = error as any
      return {
        status: 403,
        body: { error: err.message || 'Limit reached', ...(err.details || {}) },
      }
    }

    if ((error as any).errors) {
      const err = error as any
      return {
        status: 400,
        body: { error: 'Failed to create organization', details: err.errors?.[0]?.message || 'Clerk API error' },
      }
    }

    const errMsg = (error as Error)?.message || 'Failed to create organization'
    return {
      status: 500,
      body: { error: 'Failed to create organization', details: errMsg },
    }
  }
}) as any
