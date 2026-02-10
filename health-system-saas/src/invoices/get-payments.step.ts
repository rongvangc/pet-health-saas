import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { clerkAuth } from '../middlewares/auth.middleware'
import { invoiceService } from '../services/invoices/index.js'

/**
 * Get Invoice Payments
 * GET /invoices/:id/payments
 * Retrieve payment history for an invoice
 */
export const config = {
  name: 'GetInvoicePayments',
  type: 'api',
  method: 'GET',
  path: '/invoices/:id/payments',
  middleware: [clerkAuth],
  emits: [],
}

export const handler: Handlers['GetInvoicePayments'] = async (req, { logger }) => {
  const { user, pathParams } = req as AuthenticatedRequest<typeof req.body>
  
  try {
    const invoiceId = pathParams.id

    // Get invoice first to check permissions and clinic isolation
    const invoice = await invoiceService.getInvoice(invoiceId, user.clinicId!)

    // Check permission - STAFF can view all, PET_OWNER only their own
    if (user.role === 'PET_OWNER' && invoice.petOwnerId !== user.id) {
      return {
        status: 403,
        body: {
          error: 'Forbidden',
          message: 'You can only view payment history for your own invoices',
        },
      }
    }

    const payments = await invoiceService.getPayments(invoiceId, user.clinicId!)

    logger.info('Retrieved invoice payments', { invoiceId, paymentCount: payments.length })

    const totalPaid = payments.reduce((sum, p) => sum + Number(p.amount), 0)
    const totalAmount = Number(invoice.totalAmount)

    return {
      status: 200,
      body: {
        success: true,
        data: {
          invoiceId,
          invoiceNumber: invoice.invoiceNumber,
          invoiceTotal: totalAmount,
          totalPaid,
          remainingBalance: totalAmount - totalPaid,
          payments: payments.map((payment) => ({
            id: payment.id,
            amount: Number(payment.amount),
            paymentMethod: payment.paymentMethod,
            transactionId: payment.transactionId,
            paymentDate: payment.paymentDate.toISOString(),
            notes: payment.notes,
          })),
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error retrieving invoice payments'
    logger.error('Error retrieving invoice payments', { error: message })

    if (message.includes('not found')) {
      return {
        status: 404,
        body: { error: 'Not Found', message: 'Invoice not found' },
      }
    }

    return {
      status: 500,
      body: { error: 'Internal Server Error', message },
    }
  }
}
