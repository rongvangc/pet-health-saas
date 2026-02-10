import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { clerkAuth } from '../middlewares/auth.middleware'
import { invoiceService } from '../services/invoices/index.js'

/**
 * Get Invoice
 * GET /invoices/:id
 * Retrieve detailed invoice information
 */
export const config = {
  name: 'GetInvoice',
  type: 'api',
  method: 'GET',
  path: '/invoices/:id',
  middleware: [clerkAuth],
  emits: [],
}

export const handler: Handlers['GetInvoice'] = async (req, { logger }) => {
  const { user, pathParams } = req as AuthenticatedRequest<typeof req.body>
  
  try {
    const invoiceId = pathParams.id

    const invoice = await invoiceService.getInvoice(invoiceId, user.clinicId!)

    // Check permission - STAFF can view all, PET_OWNER only their own
    if (user.role === 'PET_OWNER' && invoice.petOwnerId !== user.id) {
      return {
        status: 403,
        body: {
          error: 'Forbidden',
          message: 'You can only view your own invoices',
        },
      }
    }

    logger.info('Retrieved invoice', { invoiceId })

    // Parse line items from JSON
    const lineItems = invoice.items ? JSON.parse(invoice.items) : []
    const totalAmount = Number(invoice.totalAmount)
    const paidAmount = invoice.payments.reduce((sum, p) => sum + Number(p.amount), 0)

    return {
      status: 200,
      body: {
        success: true,
        data: {
          id: invoice.id,
          invoiceNumber: invoice.invoiceNumber,
          status: invoice.status,
          appointmentId: invoice.appointmentId,
          petName: invoice.appointment?.pet?.name,
          petOwnerId: invoice.petOwnerId,
          ownerName: invoice.petOwner.name,
          totalAmount,
          dueDate: invoice.dueDate?.toISOString(),
          notes: invoice.notes,
          lineItems,
          payments: invoice.payments.map((payment) => ({
            id: payment.id,
            amount: Number(payment.amount),
            paymentMethod: payment.paymentMethod,
            paymentDate: payment.paymentDate.toISOString(),
            transactionId: payment.transactionId,
            notes: payment.notes,
          })),
          paidAmount,
          remainingBalance: totalAmount - paidAmount,
          createdAt: invoice.createdAt.toISOString(),
          updatedAt: invoice.updatedAt.toISOString(),
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error retrieving invoice'
    logger.error('Error retrieving invoice', { error: message })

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
