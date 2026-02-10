import { z } from 'zod'
import { clerkAuth } from '../middlewares/auth.middleware'
import { USER_ROLES, CLINIC_MANAGEMENT_ROLES } from '../constants/roles'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { clinicService } from '../services/clinics/index.js'
import { emitEvent } from '../utils/emit'

export const config = {
  name: 'AddStaffToClinic',
  type: 'api',
  method: 'POST',
  path: '/clinics/:id/staff',
  middleware: [clerkAuth],
  bodySchema: z.object({
    userId: z.string(),
    role: z.enum([USER_ROLES.VET, USER_ROLES.RECEPTIONIST, USER_ROLES.CLINIC_OWNER]),
  }),
  emits: ['clinic_staff.added'],
}

export const handler: Handlers['AddStaffToClinic'] = async (req, { emit, logger }) => {
  const { user, body, pathParams } = req as AuthenticatedRequest<typeof req.body>
  try {
    if (!(CLINIC_MANAGEMENT_ROLES as readonly string[]).includes(user.role as string)) {
      return { status: 403, body: { error: 'Forbidden' } }
    }

    if (!user.organizationId) {
      return { status: 400, body: { error: 'Organization ID not found' } }
    }

    const staff = await clinicService.addStaffToClinic(pathParams.id, user.organizationId, body)

    await emitEvent(emit, {
      topic: 'clinic_staff.added',
      data: { clinicId: pathParams.id, userId: staff.id, timestamp: new Date().toISOString() },
    })

    logger.info('Staff added to clinic', { staffId: staff.id })

    return {
      status: 201,
      body: { success: true, data: { id: staff.id, email: staff.email, role: staff.role } },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal Server Error'
    logger.error('Error adding staff', { error: message })
    return { status: 500, body: { error: 'Internal Server Error', message } }
  }
}
