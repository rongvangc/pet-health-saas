import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { clerkAuth } from '../middlewares/auth.middleware'
import { vaccinationService } from '../services/vaccinations/index.js'

export const config = {
  name: 'ListVaccinations',
  type: 'api',
  method: 'GET',
  path: '/pets/:petId/vaccinations',
  middleware: [clerkAuth],
  emits: [],
}

export const handler: Handlers['ListVaccinations'] = async (req, { logger }) => {
  const { user, pathParams } = req as AuthenticatedRequest<typeof req.body>
  
  try {
    if (!user.clinicId) {
      return { status: 400, body: { error: 'Clinic ID not found' } }
    }

    const vacs = await vaccinationService.listVaccinations(user.clinicId, pathParams.petId)

    logger.info('Listed vaccinations', { count: vacs.length })

    return {
      status: 200,
      body: {
        success: true,
        data: {
          vaccinations: vacs.map((v) => ({
            id: v.id,
            vaccineType: v.vaccineType,
            dateAdministered: v.dateAdministered.toISOString(),
            nextDueDate: v.nextDueDate?.toISOString() || null,
            administeredBy: `${v.administrator.firstName || ''} ${v.administrator.lastName || ''}`.trim(),
          })),
          count: vacs.length,
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error'
    logger.error('Error listing vaccinations', { error: message })
    return { status: 500, body: { error: 'Internal Server Error', message } }
  }
}
