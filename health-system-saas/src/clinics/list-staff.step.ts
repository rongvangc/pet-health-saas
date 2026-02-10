import { clerkAuth } from '../middlewares/auth.middleware'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { clinicService } from '../services/clinics/index.js'

export const config = {
  name: 'ListClinicStaff',
  type: 'api',
  method: 'GET',
  path: '/clinics/:id/staff',
  middleware: [clerkAuth],
  emits: [],
}

export const handler: Handlers['ListClinicStaff'] = async (req, { logger }) => {
  const { user, pathParams } = req as AuthenticatedRequest
  try {
    if (!user.organizationId) {
      return { status: 400, body: { error: 'Organization ID not found' } }
    }

    const staff = await clinicService.listStaff(pathParams.id, user.organizationId)

    logger.info('Listed clinic staff', { count: staff.length })

    return { status: 200, body: { success: true, data: { staff } } }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal Server Error'
    logger.error('Error listing staff', { error: message })
    return { status: 500, body: { error: 'Internal Server Error', message } }
  }
}
