import { clerkAuth } from '../middlewares/auth.middleware'
import { PAGINATION } from '../constants/validation'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { clinicService } from '../services/clinics/index.js'

export const config = {
  name: 'ListClinics',
  type: 'api',
  method: 'GET',
  path: '/clinics',
  middleware: [clerkAuth],
  queryParams: [
    { name: 'page', description: 'Page number (default: 1)' },
    { name: 'limit', description: 'Items per page (default: 20)' },
  ],
  emits: [],
}

export const handler: Handlers['ListClinics'] = async (req, { logger }) => {
  const { user, queryParams } = req as AuthenticatedRequest
  try {
    const query = queryParams || {}
    const page = Math.max(PAGINATION.DEFAULT_PAGE, parseInt(query.page as string) || PAGINATION.DEFAULT_PAGE)
    const limit = Math.min(PAGINATION.MAX_LIMIT, Math.max(1, parseInt(query.limit as string) || PAGINATION.DEFAULT_LIMIT))

    if (!user.organizationId) {
      return {
        status: 400,
        body: { error: 'Bad Request', message: 'Organization context is required to list clinics' },
      }
    }

    const result = await clinicService.listClinics(user.organizationId, { page, limit })

    logger.info('Listed clinics', { count: result.clinics.length, total: result.total })

    return {
      status: 200,
      body: {
        success: true,
        data: {
          clinics: result.clinics.map((c) => ({
            id: c.id,
            name: c.name,
            address: c.address,
            email: c.email,
            phone: c.phone,
            serviceCount: (c as { services?: unknown[] }).services?.length || 0,
          })),
          pagination: { page, limit, total: result.total },
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal Server Error'
    logger.error('Error listing clinics', { error: message })
    return { status: 500, body: { error: 'Internal Server Error', message } }
  }
}
