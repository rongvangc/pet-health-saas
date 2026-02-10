import { z } from 'zod'
import type { Handlers } from 'motia'
import { verifyToken } from '@clerk/backend'
import { subscriptionService } from '../services/subscriptions/index.js'

export const config = {
  type: 'api' as const,
  name: 'GetSubscription',
  method: 'GET' as const,
  path: '/subscriptions/me',
  description: 'Get current user subscription details',
  emits: [],
  
  bodySchema: z.object({}),
  
  responseSchema: {
    200: z.object({
      subscription: z.object({
        id: z.string(),
        plan: z.enum(['FREE', 'BUSINESS', 'ENTERPRISE']),
        status: z.enum(['ACTIVE', 'PAST_DUE', 'CANCELED', 'TRIALING']),
        maxOrganizations: z.number(),
        currentOrgCount: z.number(),
        remainingSlots: z.number(),
        canCreateOrg: z.boolean(),
        currentPeriodEnd: z.string().nullable(),
        trialEndsAt: z.string().nullable(),
      }),
      organizations: z.array(z.object({
        id: z.string(),
        clerkOrgId: z.string(),
        name: z.string(),
        slug: z.string(),
        clinicsCount: z.number(),
      })),
    }),
    401: z.object({
      error: z.string(),
    }),
    404: z.object({
      error: z.string(),
    }),
    500: z.object({
      error: z.string(),
      details: z.string().optional(),
    }),
  },
}

export const handler: Handlers['GetSubscription'] = async (req, { logger }) => {
  const authHeader = Array.isArray(req.headers.authorization)
    ? req.headers.authorization[0]
    : req.headers.authorization
  const token = authHeader?.replace('Bearer ', '')
  
  if (!token) {
    return {
      status: 401,
      body: { error: 'Unauthorized' },
    }
  }

  try {
    if (!process.env.CLERK_SECRET_KEY) {
      return {
        status: 500,
        body: { error: 'Failed to get subscription', details: 'CLERK_SECRET_KEY not configured' },
      }
    }

    const jwtPayload = await verifyToken(token, {
      secretKey: process.env.CLERK_SECRET_KEY,
    })
    const clerkUserId = jwtPayload.sub

    const result = await subscriptionService.getSubscription(clerkUserId)

    if (!result) {
      return {
        status: 404,
        body: { error: 'User not found' },
      }
    }

    return {
      status: 200,
      body: result,
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to get subscription'
    logger.error('Get subscription error:', error)
    return {
      status: 500,
      body: { error: 'Failed to get subscription', details: message },
    }
  }
}
