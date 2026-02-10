import { z } from 'zod'
import { clerkAuth } from '../middlewares/auth.middleware'
import { STRING_LENGTHS } from '../constants/validation'
import { clinicService } from '../services/clinics/index.js'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { emitEvent } from '../utils/emit'

export const config = {
  name: 'CreateClinicService',
  type: 'api',
  method: 'POST',
  path: '/clinics/:id/services',
  middleware: [clerkAuth],
  bodySchema: z.object({
    name: z.string().min(STRING_LENGTHS.MIN_NAME).max(STRING_LENGTHS.MAX_NAME),
    description: z.string().max(STRING_LENGTHS.MAX_REASON).optional(),
    price: z.number().positive(),
    durationMinutes: z.number().positive(),
    category: z.string().optional(),
  }),
  emits: ['clinic_service.created'],
}

export const handler: Handlers['CreateClinicService'] = async (req, { emit, logger }) => {
  const { user, body, pathParams } = req as AuthenticatedRequest<typeof req.body>
  try {
    if (user.role !== 'CLINIC_OWNER' && user.role !== 'SYSTEM_ADMIN') {
      return { status: 403, body: { error: 'Forbidden' } }
    }

    if (!user.organizationId) {
      return { status: 400, body: { error: 'Organization ID not found' } }
    }

    const service = await clinicService.createService(pathParams.id, user.organizationId, {
      name: body.name,
      description: body.description,
      price: (body as any).basePrice || (body as any).price,
      durationMinutes: (body as any).duration || (body as any).durationMinutes,
      category: (body as any).category,
    })

    await emitEvent(emit, {
      topic: 'clinic_service.created',
      data: { serviceId: service.id, clinicId: service.clinicId, timestamp: new Date().toISOString() },
    })

    logger.info('Service created', { serviceId: service.id })

    return { status: 201, body: { success: true, data: service } }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal Server Error'
    logger.error('Error creating service', { error: message })
    return { status: 500, body: { error: 'Internal Server Error', message } }
  }
}
