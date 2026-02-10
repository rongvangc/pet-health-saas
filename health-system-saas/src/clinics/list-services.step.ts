import { clerkAuth } from '../middlewares/auth.middleware'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { clinicService } from '../services/clinics/index.js'

export const config = {
  name: 'ListClinicServices',
  type: 'api',
  method: 'GET',
  path: '/clinics/:id/services',
  middleware: [clerkAuth],
  emits: [],
}

export const handler: Handlers['ListClinicServices'] = async (req, { logger }) => {
  const { user, pathParams } = req as AuthenticatedRequest
  try {
    const clinic = await clinicService.getClinic(pathParams.id)

    const clinicOrgId = (clinic as { organizationId?: string; organization?: { id?: string } }).organizationId
      ?? (clinic as { organization?: { id?: string } }).organization?.id

    if (clinicOrgId && user.organizationId && clinicOrgId !== user.organizationId) {
      return { status: 403, body: { error: 'Forbidden' } }
    }

    const services = await clinicService.listServices(pathParams.id)

    logger.info('Listed clinic services', { count: services.length })

    return { status: 200, body: { success: true, data: { services } } }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal Server Error'
    logger.error('Error listing services', { error: message })
    return { status: 500, body: { error: 'Internal Server Error', message } }
  }
}
