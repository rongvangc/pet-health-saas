import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { clerkAuth } from '../middlewares/auth.middleware'
import { invoiceService } from '../services/invoices/index.js'

/**
 * Get Invoice PDF
 * GET /invoices/:id/pdf
 * Generate and retrieve PDF version of invoice
 */
export const config = {
  name: 'GetInvoicePDF',
  type: 'api',
  method: 'GET',
  path: '/invoices/:id/pdf',
  middleware: [clerkAuth],
  emits: [],
}

export const handler: Handlers['GetInvoicePDF'] = async (req, { logger }) => {
  const { user, pathParams } = req as AuthenticatedRequest<typeof req.body>
  
  try {
    const invoiceId = pathParams.id

    // Verify access
    const invoice = await invoiceService.getInvoice(invoiceId, user.clinicId!)

    if (user.role === 'PET_OWNER' && invoice.petOwnerId !== user.id) {
      return {
        status: 403,
        body: {
          error: 'Forbidden',
          message: 'You can only download your own invoice PDFs',
        },
      }
    }

    const pdfData = await invoiceService.generateInvoicePDF(invoiceId, user.clinicId!)

    logger.info('Generated invoice PDF', { invoiceId })

    return {
      status: 200,
      body: {
        success: true,
        data: {
          invoiceId: pdfData.invoiceId,
          invoiceNumber: invoice.invoiceNumber,
          pdfUrl: pdfData.pdfUrl,
          generatedAt: pdfData.generatedAt,
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error generating invoice PDF'
    logger.error('Error generating invoice PDF', { error: message })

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
