import { z } from 'zod'
import { clerkAuth } from '../middlewares/auth.middleware'
import { STRING_LENGTHS } from '../constants/validation'
import { prisma } from '../lib/prisma'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { emitEvent } from '../utils/emit'

export const config = {
  name: 'CreateClinic',
  type: 'api',
  method: 'POST',
  path: '/clinics',
  middleware: [clerkAuth],
  bodySchema: z.object({
    name: z.string().min(STRING_LENGTHS.MIN_NAME).max(STRING_LENGTHS.MAX_NAME),
    address: z.string().min(STRING_LENGTHS.MIN_ADDRESS).max(STRING_LENGTHS.MAX_ADDRESS),
    phone: z.string().min(STRING_LENGTHS.MIN_ADDRESS).max(STRING_LENGTHS.MAX_PHONE),
    email: z.string().email(),
    website: z.string().url().optional(),
    timezone: z.string(),
    openingHours: z.record(z.string(), z.string()).optional(),
  }),
  emits: ['clinic.created'],
}

export const handler: Handlers['CreateClinic'] = async (req, { emit, logger }) => {
  const { user, body } = req as AuthenticatedRequest<typeof req.body>
  try {
    if (user.role !== 'SYSTEM_ADMIN' && user.role !== 'CLINIC_OWNER') {
      return { status: 403, body: { error: 'Forbidden', message: 'Only clinic owners can create clinics' } }
    }

    if (!user.organizationId) {
      return {
        status: 400,
        body: { error: 'Bad Request', message: 'Organization context is required to create clinics' },
      }
    }

    const clinic = await prisma.clinic.create({
      data: {
        name: body.name,
        address: body.address,
        phone: body.phone,
        organizationId: user.organizationId,
      },
    })

    await emitEvent(emit, {
      topic: 'clinic.created',
      data: { clinicId: clinic.id, name: clinic.name, timestamp: new Date().toISOString() },
    })

    logger.info('Clinic created', { clinicId: clinic.id, name: clinic.name })

    return {
      status: 201,
      body: {
        success: true,
        data: {
          id: clinic.id,
          name: clinic.name,
          address: clinic.address,
          email: clinic.email,
          phone: clinic.phone,
          website: clinic.website,
          timezone: clinic.timezone,
          currency: clinic.currency,
          createdAt: clinic.createdAt.toISOString(),
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal Server Error'
    logger.error('Error creating clinic', { error: message })
    if (message.includes('limit')) {
      return { status: 400, body: { error: 'Bad Request', message } }
    }
    return { status: 500, body: { error: 'Internal Server Error', message } }
  }
}
