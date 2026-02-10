import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { clerkAuth } from '../middlewares/auth.middleware'
import { USER_ROLES, MEDICAL_STAFF_ROLES } from '../constants/roles'
import { vaccinationService } from '../services/vaccinations/index.js'
import { emitEvent } from '../utils/emit'

export const config = {
  name: 'CancelVaccination',
  type: 'api',
  method: 'POST',
  path: '/vaccinations/:id/cancel',
  middleware: [clerkAuth],
  emits: ['vaccination.cancelled'],
}

export const handler: Handlers['CancelVaccination'] = async (req, { emit, logger }) => {
  const { user, pathParams } = req as AuthenticatedRequest<typeof req.body>
  
  try {
    if (user.role !== USER_ROLES.VET && user.role !== USER_ROLES.CLINIC_OWNER) {
      return { status: 403, body: { error: 'Forbidden' } }
    }

    if (!user.clinicId) {
      return { status: 400, body: { error: 'Clinic ID not found' } }
    }

    const vac = await vaccinationService.cancelVaccination(pathParams.id, user.clinicId)

    await emitEvent(emit, {
      topic: 'vaccination.cancelled',
      data: {
        vaccinationId: vac.id,
        timestamp: new Date().toISOString(),
      },
    })

    logger.info('Vaccination cancelled', { vaccinationId: vac.id })

    return { status: 200, body: { success: true, data: vac } }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error'
    logger.error('Error cancelling vaccination', { error: message })
    return { status: 500, body: { error: 'Internal Server Error', message } }
  }
}
