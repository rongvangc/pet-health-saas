import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { clerkAuth } from '../middlewares/auth.middleware'
import { PAGINATION } from '../constants/validation'
import { prisma } from '../lib/prisma'

/**
 * List Invoices
 * GET /invoices
 * Returns list of invoices with optional filtering
 */
export const config = {
  name: 'ListInvoices',
  type: 'api',
  method: 'GET',
  path: '/invoices',
  middleware: [clerkAuth],
  queryParams: [
    { name: 'page', description: 'Page number (default: 1)' },
    { name: 'limit', description: 'Items per page (default: 20, max: 100)' },
    { name: 'status', description: 'Filter by invoice status' },
    { name: 'petOwnerId', description: 'Filter by pet owner' },
    { name: 'startDate', description: 'Filter from date (ISO format)' },
    { name: 'endDate', description: 'Filter to date (ISO format)' },
  ],
  emits: [],
}

export const handler: Handlers['ListInvoices'] = async (req, { logger }) => {
  const { user, queryParams } = req as AuthenticatedRequest<typeof req.body>
  
  try {
    // Check permission - VIEW_BILLING or MANAGE_BILLING
    if (!user.permissions.includes('VIEW_BILLING') && !user.permissions.includes('MANAGE_BILLING')) {
      return {
        status: 403,
        body: {
          error: 'Forbidden',
          message: 'You do not have permission to view invoices',
        },
      }
    }

    const query = queryParams || {}
    const page = Math.max(PAGINATION.DEFAULT_PAGE, parseInt(query.page as string) || PAGINATION.DEFAULT_PAGE)
    const limit = Math.min(PAGINATION.MAX_LIMIT, Math.max(1, parseInt(query.limit as string) || PAGINATION.DEFAULT_LIMIT))

    let startDate: Date | undefined
    let endDate: Date | undefined

    if (query.startDate) {
      startDate = new Date(query.startDate as string)
    }
    if (query.endDate) {
      endDate = new Date(query.endDate as string)
    }

    const result = await prisma.invoice.findMany({
      where: { clinicId: user.clinicId },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    })

    logger.info('Listed invoices', { count: result.length })

    return {
      status: 200,
      body: {
        success: true,
        data: result,
        pagination: {
          page,
          limit,
          total: result.length,
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error'
    logger.error('Error listing invoices', { error: message })

    return {
      status: 500,
      body: { error: 'Internal Server Error', message },
    }
  }
}
