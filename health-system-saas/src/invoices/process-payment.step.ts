import { z } from 'zod'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { clerkAuth } from '../middlewares/auth.middleware'
import { PAYMENT_METHODS } from '../constants/invoices'
import { invoiceService } from '../services/invoices/index.js'
import { emitEvent } from '../utils/emit'

/**
 * Process Payment for Invoice
 * POST /invoices/:id/payments
 * Records a payment against an invoice
 */
export const config = {
  name: 'ProcessPayment',
  type: 'api',
  method: 'POST',
  path: '/invoices/:id/payments',
  middleware: [clerkAuth],
  bodySchema: z.object({
    amount: z.number().positive(),
    paymentMethod: z.string().refine((m) => Object.values(PAYMENT_METHODS).includes(m as any)),
    transactionId: z.string().optional(),
    notes: z.string().max(500).optional(),
  }),
  emits: ['payment.processed'],
}

export const handler: Handlers['ProcessPayment'] = async (req, { emit, logger }) => {
  const { user, body, pathParams } = req as AuthenticatedRequest<typeof req.body>
  
  try {
    const invoiceId = pathParams.id

    // Check permission - PROCESS_PAYMENTS or CLINIC_OWNER
    if (!user.permissions.includes('PROCESS_PAYMENTS') && user.role !== 'CLINIC_OWNER') {
      return {
        status: 403,
        body: {
          error: 'Forbidden',
          message: 'You do not have permission to process payments',
        },
      }
    }

    const payment = await invoiceService.processPayment(invoiceId, user.clinicId!, {
      amount: body.amount,
      paymentMethod: body.paymentMethod,
      transactionId: body.transactionId,
      notes: body.notes,
    })

    // Emit event
    await emitEvent(emit, {
      topic: 'payment.processed',
      data: {
        paymentId: payment.id,
        invoiceId: payment.invoiceId,
        amount: payment.amount,
        paymentMethod: payment.paymentMethod,
        timestamp: new Date().toISOString(),
      },
    })

    logger.info('Payment processed', { paymentId: payment.id, invoiceId, amount: payment.amount })

    return {
      status: 201,
      body: {
        success: true,
        data: {
          id: payment.id,
          invoiceId: payment.invoiceId,
          amount: payment.amount,
          paymentMethod: payment.paymentMethod,
          transactionId: payment.transactionId,
          paymentDate: payment.paymentDate.toISOString(),
          notes: payment.notes,
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error processing payment'
    logger.error('Error processing payment', { error: message })

    if (message.includes('not found')) {
      return {
        status: 404,
        body: { error: 'Not Found', message: 'Invoice not found' },
      }
    }

    if (message.includes('exceeds')) {
      return {
        status: 400,
        body: { error: 'Bad Request', message },
      }
    }

    return {
      status: 500,
      body: { error: 'Internal Server Error', message },
    }
  }
}
