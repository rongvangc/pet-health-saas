import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { clerkAuth } from '../middlewares/auth.middleware'
import { invoiceService } from '../services/invoices/index.js'

/**
 * Get Invoice Statistics
 * GET /invoices/stats/overview
 * Retrieve billing statistics and insights for the clinic
 */
export const config = {
  name: 'GetInvoiceStats',
  type: 'api',
  method: 'GET',
  path: '/invoices/stats/overview',
  middleware: [clerkAuth],
  queryParams: [
    { name: 'startDate', description: 'Filter from date (ISO format)' },
    { name: 'endDate', description: 'Filter to date (ISO format)' },
  ],
  emits: [],
}

export const handler: Handlers['GetInvoiceStats'] = async (req, { logger }) => {
  const { user, queryParams } = req as AuthenticatedRequest<typeof req.body>
  
  try {
    // Check permission - VIEW_BILLING, MANAGE_BILLING, or CLINIC_OWNER
    if (
      !user.permissions.includes('VIEW_BILLING') &&
      !user.permissions.includes('MANAGE_BILLING') &&
      user.role !== 'CLINIC_OWNER'
    ) {
      return {
        status: 403,
        body: {
          error: 'Forbidden',
          message: 'You do not have permission to view billing statistics',
        },
      }
    }

    const query = queryParams || {}
    let startDate: Date | undefined
    let endDate: Date | undefined

    if (query.startDate) {
      startDate = new Date(query.startDate as string)
    }
    if (query.endDate) {
      endDate = new Date(query.endDate as string)
    }

    // Default to last 30 days if not specified
    if (!startDate && !endDate) {
      endDate = new Date()
      startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000)
    }

    const stats = await invoiceService.getInvoiceStats(user.clinicId!, startDate, endDate)

    logger.info('Retrieved invoice statistics', {
      totalAmount: stats.totalAmount,
      totalPaid: stats.totalPaid,
    })

    return {
      status: 200,
      body: {
        success: true,
        data: {
          period: {
            start: startDate?.toISOString(),
            end: endDate?.toISOString(),
          },
          summary: {
            totalIssued: stats.totalIssued,
            totalAmount: stats.totalAmount,
            totalPaid: stats.totalPaid,
            totalOutstanding: stats.totalOutstanding,
            collectionRate: stats.totalAmount > 0 ? ((stats.totalPaid / stats.totalAmount) * 100).toFixed(2) : '0',
          },
          byStatus: stats.byStatus,
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error retrieving stats'
    logger.error('Error retrieving invoice statistics', { error: message })

    return {
      status: 500,
      body: { error: 'Internal Server Error', message },
    }
  }
}
