import { clerkAuth } from '../middlewares/auth.middleware'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { clinicService } from '../services/clinics/index.js'

export const config = {
  name: 'GetClinic',
  type: 'api',
  method: 'GET',
  path: '/clinics/:id',
  middleware: [clerkAuth],
  emits: [],
}

export const handler: Handlers['GetClinic'] = async (req, { logger }) => {
  const { user, pathParams } = req as AuthenticatedRequest
  try {
    const clinic = await clinicService.getClinic(pathParams.id)

    const clinicOrgId = (clinic as { organizationId?: string; organization?: { id?: string } }).organizationId
      ?? (clinic as { organization?: { id?: string } }).organization?.id

    if (clinicOrgId && user.organizationId && clinicOrgId !== user.organizationId) {
      return { status: 403, body: { error: 'Forbidden', message: 'Access denied' } }
    }

    logger.info('Retrieved clinic', { clinicId: clinic.id })

    return {
      status: 200,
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
          services: clinic.services || [],
          createdAt: clinic.createdAt.toISOString(),
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal Server Error'
    logger.error('Error retrieving clinic', { error: message })
    if (message.includes('not found')) {
      return { status: 404, body: { error: 'Not Found' } }
    }
    return { status: 500, body: { error: 'Internal Server Error', message } }
  }
}
