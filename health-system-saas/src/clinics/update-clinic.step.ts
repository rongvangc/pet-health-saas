import { z } from 'zod'
import { clerkAuth } from '../middlewares/auth.middleware'
import { STRING_LENGTHS } from '../constants/validation'
import { prisma } from '../lib/prisma'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { clinicService } from '../services/clinics/index.js'
import { emitEvent } from '../utils/emit'

export const config = {
  name: 'UpdateClinic',
  type: 'api',
  method: 'PATCH',
  path: '/clinics/:id',
  middleware: [clerkAuth],
  bodySchema: z.object({
    name: z.string().min(STRING_LENGTHS.MIN_NAME).max(STRING_LENGTHS.MAX_NAME).optional(),
    address: z.string().min(STRING_LENGTHS.MIN_ADDRESS).max(STRING_LENGTHS.MAX_ADDRESS).optional(),
    phone: z.string().min(STRING_LENGTHS.MIN_ADDRESS).max(STRING_LENGTHS.MAX_PHONE).optional(),
    email: z.string().email().optional(),
    website: z.string().url().optional(),
    timezone: z.string().optional(),
    isActive: z.boolean().optional(),
  }),
  emits: ['clinic.updated'],
}

export const handler: Handlers['UpdateClinic'] = async (req, { emit, logger }) => {
  const { user, body, pathParams } = req as AuthenticatedRequest<typeof req.body>
  try {
    if (user.role !== 'CLINIC_OWNER' && user.role !== 'SYSTEM_ADMIN') {
      return { status: 403, body: { error: 'Forbidden', message: 'Only clinic owners can update clinics' } }
    }

    if (!user.organizationId) {
      return { status: 400, body: { error: 'Organization ID not found' } }
    }

    const clinic = await clinicService.updateClinic(pathParams.id, user.organizationId, body)

    await emitEvent(emit, { topic: 'clinic.updated', data: { clinicId: clinic.id, timestamp: new Date().toISOString() } })

    logger.info('Clinic updated', { clinicId: clinic.id })

    return { status: 200, body: { success: true, data: clinic } }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal Server Error'
    logger.error('Error updating clinic', { error: message })
    if (message.includes('not found')) {
      return { status: 404, body: { error: 'Not Found' } }
    }
    return { status: 500, body: { error: 'Internal Server Error', message } }
  }
}
