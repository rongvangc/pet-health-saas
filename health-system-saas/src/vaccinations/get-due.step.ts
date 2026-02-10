import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { clerkAuth } from '../middlewares/auth.middleware'
import { vaccinationService } from '../services/vaccinations/index.js'

export const config = {
  name: 'GetDueVaccinations',
  type: 'api',
  method: 'GET',
  path: '/vaccinations/due',
  middleware: [clerkAuth],
  queryParams: [{ name: 'days', description: 'Window in days (default: 30)' }],
  emits: [],
}

export const handler: Handlers['GetDueVaccinations'] = async (req, { logger }) => {
  const { user, queryParams } = req as AuthenticatedRequest<typeof req.body>
  
  try {
    if (!user.clinicId) {
      return { status: 400, body: { error: 'Clinic ID not found' } }
    }

    const query = queryParams || {}
    const days = Math.max(1, parseInt(query.days as string) || 30)

    const vacs = await vaccinationService.getDueVaccinations(user.clinicId, days)

    logger.info('Retrieved due vaccinations', { count: vacs.length, window: days })

    return {
      status: 200,
      body: {
        success: true,
        data: {
          vaccinations: vacs.map((v) => ({
            id: v.id,
            petId: v.petId,
            petName: v.pet.name,
            ownerEmail: v.pet.owner.email,
            vaccineType: v.vaccineType,
            nextDueDate: v.nextDueDate ? v.nextDueDate.toISOString() : null,
            daysUntilDue: v.nextDueDate ? Math.floor((v.nextDueDate.getTime() - Date.now()) / (24 * 60 * 60 * 1000)) : null,
          })),
          count: vacs.length,
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error'
    logger.error('Error getting due vaccinations', { error: message })
    return { status: 500, body: { error: 'Internal Server Error', message } }
  }
}
