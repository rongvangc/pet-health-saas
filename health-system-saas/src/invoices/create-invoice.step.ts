import { z } from 'zod'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { clerkAuth } from '../middlewares/auth.middleware'
import { prisma } from '../lib/prisma'
import { STRING_LENGTHS } from '../constants/validation'
import { emitEvent } from '../utils/emit'

/**
 * Create Invoice
 * POST /invoices
 * Creates invoice for an appointment with line items
 */
export const config = {
  name: 'CreateInvoice',
  type: 'api',
  method: 'POST',
  path: '/invoices',
  middleware: [clerkAuth],
  bodySchema: z.object({
    appointmentId: z.string(),
    petOwnerId: z.string(),
    items: z.array(
      z.object({
        serviceId: z.string().optional(),
        serviceName: z.string().min(1).max(100),
        description: z.string().max(500).optional(),
        quantity: z.number().positive(),
        unitPrice: z.number().positive(), // in cents
      })
    ).min(1),
    notes: z.string().max(1000).optional(),
  }),
  emits: ['invoice.created'],
}

export const handler: Handlers['CreateInvoice'] = async (req, { emit, logger }) => {
  const { user, body } = req as AuthenticatedRequest<typeof req.body>
  
  try {
    // Check permission - MANAGE_BILLING or CLINIC_OWNER
    if (!user.permissions.includes('MANAGE_BILLING') && user.role !== 'CLINIC_OWNER') {
      return {
        status: 403,
        body: {
          error: 'Forbidden',
          message: 'You do not have permission to create invoices',
        },
      }
    }

    if (!user.clinicId) {
      return {
        status: 400,
        body: {
          error: 'Bad Request',
          message: 'Clinic context is required to create invoices',
        },
      }
    }

    const totalAmount = body.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0)

    const invoice = await prisma.invoice.create({
      data: {
        appointmentId: body.appointmentId,
        petOwnerId: body.petOwnerId,
        clinicId: user.clinicId,
        invoiceNumber: `INV-${Date.now()}`,
        totalAmount: totalAmount / 100, // Convert from cents
        items: JSON.stringify(body.items),
        notes: body.notes,
      },
    })

    // Emit event
    await emitEvent(emit, {
      topic: 'invoice.created',
      data: {
        invoiceId: invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        totalAmount: invoice.totalAmount.toString(),
        petOwnerId: body.petOwnerId,
        timestamp: new Date().toISOString(),
      },
    })

    logger.info('Invoice created', {
      invoiceId: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      totalAmount: invoice.totalAmount,
    })

    return {
      status: 201,
      body: {
        success: true,
        data: {
          id: invoice.id,
          invoiceNumber: invoice.invoiceNumber,
          status: invoice.status,
          totalAmount: invoice.totalAmount,
          paidAmount: invoice.paidAmount,
          invoiceDate: invoice.invoiceDate.toISOString(),
          dueDate: invoice.dueDate?.toISOString() || null,
          items: invoice.items ? JSON.parse(invoice.items) : [],
          createdAt: invoice.createdAt.toISOString(),
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error creating invoice'
    logger.error('Error creating invoice', { error: message })

    if (message.includes('not found')) {
      return {
        status: 404,
        body: { error: 'Not Found', message: 'Appointment not found' },
      }
    }

    return {
      status: 500,
      body: { error: 'Internal Server Error', message },
    }
  }
}
