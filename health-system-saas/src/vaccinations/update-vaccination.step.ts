import { z } from 'zod'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { clerkAuth } from '../middlewares/auth.middleware'
import { USER_ROLES } from '../constants/roles'
import { vaccinationService } from '../services/vaccinations/index.js'

export const config = {
  name: 'UpdateVaccination',
  type: 'api',
  method: 'PATCH',
  path: '/vaccinations/:id',
  middleware: [clerkAuth],
  bodySchema: z.object({
    notes: z.string().optional(),
  }),
  emits: [],
}

export const handler: Handlers['UpdateVaccination'] = async (req, { logger }) => {
  const { user, body, pathParams } = req as AuthenticatedRequest<typeof req.body>
  
  try {
    if (user.role !== USER_ROLES.VET) {
      return { status: 403, body: { error: 'Forbidden' } }
    }

    if (!user.clinicId) {
      return { status: 400, body: { error: 'Clinic ID not found' } }
    }

    const vac = await vaccinationService.updateVaccination(pathParams.id, user.clinicId, body)

    logger.info('Vaccination updated', { vaccinationId: vac.id })

    return { status: 200, body: { success: true, data: vac } }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error'
    logger.error('Error updating vaccination', { error: message })
    return { status: 500, body: { error: 'Internal Server Error', message } }
  }
}
