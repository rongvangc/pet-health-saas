/**
 * Invoice & Billing Service
 * Invoice generation, payment processing, billing management
 */

import { prisma } from '../../lib/prisma'
import { generateInvoiceNumber, formatAmountToCents } from '../../utils/validators'
import { INVOICE_STATUSES, PAYMENT_METHODS } from '../../constants/invoices'

export const invoiceService = {
  /**
   * Create invoice for appointment
   */
  async createInvoice(
    clinicId: string,
    data: {
      appointmentId: string
      petOwnerId: string
      items: Array<{
        serviceId?: string
        serviceName: string
        description?: string
        quantity: number
        unitPrice: number // in cents
      }>
      notes?: string
    }
  ) {
    // Verify appointment exists
    const appointment = await prisma.appointment.findUnique({
      where: { id: data.appointmentId },
      include: { pet: true },
    })

    if (!appointment || appointment.clinicId !== clinicId) {
      throw new Error('Appointment not found')
    }

    // Calculate totals
    const subtotal = data.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
    const tax = Math.round(subtotal * 0.1) // 10% tax
    const totalAmount = subtotal + tax

    // Create invoice
    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber: generateInvoiceNumber(Date.now()),
        clinicId,
        appointmentId: data.appointmentId,
        petOwnerId: data.petOwnerId,
        status: INVOICE_STATUSES.PENDING,
        totalAmount: totalAmount,
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        notes: data.notes,
        items: JSON.stringify(data.items.map((item) => ({
          serviceName: item.serviceName,
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          total: item.quantity * item.unitPrice,
        }))),
      },
      include: {
        payments: true,
      },
    })

    return invoice
  },

  /**
   * Get invoice
   */
  async getInvoice(invoiceId: string, clinicId: string) {
    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: {
        appointment: { include: { pet: true } },
        petOwner: true,
        payments: true,
      },
    })

    if (!invoice || invoice.clinicId !== clinicId) {
      throw new Error('Invoice not found')
    }

    return invoice
  },

  /**
   * List invoices with filtering
   */
  async listInvoices(
    clinicId: string,
    options: {
      page: number
      limit: number
      status?: string
      petOwnerId?: string
      startDate?: Date
      endDate?: Date
    }
  ) {
    const skip = (options.page - 1) * options.limit

    const where: any = { clinicId }
    if (options.status) {
      where.status = options.status
    }
    if (options.petOwnerId) {
      where.petOwnerId = options.petOwnerId
    }
    if (options.startDate || options.endDate) {
      where.createdAt = {}
      if (options.startDate) {
        where.createdAt.gte = options.startDate
      }
      if (options.endDate) {
        where.createdAt.lte = options.endDate
      }
    }

    const [invoices, total] = await Promise.all([
      prisma.invoice.findMany({
        where,
        include: { payments: true },
        orderBy: { createdAt: 'desc' },
        skip,
        take: options.limit,
      }),
      prisma.invoice.count({ where }),
    ])

    return { invoices, total }
  },

  /**
   * Update invoice status
   */
  async updateInvoiceStatus(invoiceId: string, clinicId: string, status: string) {
    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
    })

    if (!invoice || invoice.clinicId !== clinicId) {
      throw new Error('Invoice not found')
    }

    const updated = await prisma.invoice.update({
      where: { id: invoiceId },
      data: { status },
      include: { payments: true },
    })

    return updated
  },

  /**
   * Process payment for invoice
   */
  async processPayment(
    invoiceId: string,
    clinicId: string,
    data: {
      amount: number // in cents
      paymentMethod: string
      transactionId?: string
      notes?: string
    }
  ) {
    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: { payments: true },
    })

    if (!invoice || invoice.clinicId !== clinicId) {
      throw new Error('Invoice not found')
    }

    // Validate payment amount - convert Decimal to number for calculation
    const totalPaidDecimal = invoice.payments.reduce((sum, p) => sum + Number(p.amount), 0)
    const remainingAmount = Number(invoice.totalAmount) - totalPaidDecimal

    if (data.amount > remainingAmount) {
      throw new Error('Payment amount exceeds remaining balance')
    }

    // Create payment record
    const payment = await prisma.payment.create({
      data: {
        invoiceId,
        clinicId,
        amount: data.amount,
        paymentMethod: data.paymentMethod,
        transactionId: data.transactionId,
        notes: data.notes,
        paymentDate: new Date(),
      },
    })

    // Update invoice status if fully paid
    const newTotalPaid = totalPaidDecimal + data.amount
    if (newTotalPaid >= Number(invoice.totalAmount)) {
      await prisma.invoice.update({
        where: { id: invoiceId },
        data: { status: INVOICE_STATUSES.PAID },
      })
    } else if (newTotalPaid > 0) {
      await prisma.invoice.update({
        where: { id: invoiceId },
        data: { status: INVOICE_STATUSES.PARTIAL },
      })
    }

    return payment
  },

  /**
   * Get payment history for invoice
   */
  async getPayments(invoiceId: string, clinicId: string) {
    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
    })

    if (!invoice || invoice.clinicId !== clinicId) {
      throw new Error('Invoice not found')
    }

    const payments = await prisma.payment.findMany({
      where: { invoiceId },
      orderBy: { paymentDate: 'desc' },
    })

    return payments
  },

  /**
   * Generate invoice PDF URL (placeholder - actual implementation depends on PDF service)
   */
  async generateInvoicePDF(invoiceId: string, clinicId: string) {
    const invoice = await this.getInvoice(invoiceId, clinicId)

    // In a real implementation, this would generate and store a PDF
    // For now, return a placeholder URL
    return {
      invoiceId,
      pdfUrl: `https://api.example.com/invoices/${invoiceId}/pdf`,
      generatedAt: new Date().toISOString(),
    }
  },

  /**
   * Get invoice statistics
   */
  async getInvoiceStats(clinicId: string, startDate?: Date, endDate?: Date) {
    const where: any = { clinicId }
    if (startDate || endDate) {
      where.createdAt = {}
      if (startDate) {
        where.createdAt.gte = startDate
      }
      if (endDate) {
        where.createdAt.lte = endDate
      }
    }

    const invoices = await prisma.invoice.findMany({
      where,
      include: { payments: true },
    })

    const totalIssued = invoices.length
    const totalAmount = invoices.reduce((sum, inv) => sum + Number(inv.totalAmount), 0)
    const totalPaid = invoices.reduce(
      (sum, inv) => sum + inv.payments.reduce((s, p) => s + Number(p.amount), 0),
      0
    )
    const totalOutstanding = totalAmount - totalPaid

    const byStatus: any = {}
    invoices.forEach((inv) => {
      byStatus[inv.status] = (byStatus[inv.status] || 0) + 1
    })

    return {
      totalIssued,
      totalAmount,
      totalPaid,
      totalOutstanding,
      byStatus,
      periodStart: startDate?.toISOString(),
      periodEnd: endDate?.toISOString(),
    }
  },
}
