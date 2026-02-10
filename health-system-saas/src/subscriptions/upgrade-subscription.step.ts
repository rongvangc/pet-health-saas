import { z } from 'zod'
import type { Handlers } from 'motia'
import { createClerkClient } from '@clerk/backend'
import { subscriptionService } from '../services/subscriptions/index.js'

export const config = {
  type: 'api' as const,
  name: 'UpgradeSubscription',
  method: 'POST' as const,
  path: '/subscriptions/upgrade',
  description: 'Upgrade subscription plan',
  emits: [],
  
  bodySchema: z.object({
    plan: z.enum(['FREE', 'BUSINESS', 'ENTERPRISE']),
  }),
  
  responseSchema: {
    200: z.object({
      subscription: z.object({
        id: z.string(),
        plan: z.enum(['FREE', 'BUSINESS', 'ENTERPRISE']),
        status: z.enum(['ACTIVE', 'PAST_DUE', 'CANCELED', 'TRIALING']),
        maxOrganizations: z.number(),
        currentOrgCount: z.number(),
        remainingSlots: z.number(),
      }),
      message: z.string(),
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

    const result = await subscriptionService.upgradeSubscription(clerkUserId, req.body.plan)

    return {
      status: 200,
      body: result,
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to upgrade subscription'
    logger.error('Upgrade subscription error:', error)
    
    if (message.includes('Cannot downgrade') || message.includes('Already on')) {
      return {
        status: 400,
        body: { error: message },
      }
    }

    return {
      status: 500,
      body: { error: 'Failed to upgrade subscription', details: message },
    }
  }
}) as any
