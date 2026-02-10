import { z } from 'zod'
import { prisma } from '../lib/prisma'
import { clerkAuth } from '../middlewares/auth.middleware'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'

/**
 * Get Appointment
 * GET /appointments/:id
 * Returns appointment details with pet, vet, and related medical records
 */
export const config = {
  name: 'GetAppointment',
  type: 'api',
  method: 'GET',
  path: '/appointments/:id',
  middleware: [clerkAuth],
  emits: [],
}

export const handler: Handlers['GetAppointment'] = async (req, { logger }) => {
  const { user, pathParams } = req as AuthenticatedRequest
  try {
    const appointment = await prisma.appointment.findUnique({
      where: { id: pathParams.id },
      include: {
        pet: { include: { owner: true } },
        vet: true,
        medicalRecords: true,
        invoices: true,
      },
    })

    if (!appointment || appointment.clinicId !== user.clinicId) {
      return {
        status: 404,
        body: {
          error: 'Not Found',
          message: 'Appointment not found',
        },
      }
    }

    logger.info('Retrieved appointment', { appointmentId: pathParams.id })

    return {
      status: 200,
      body: {
        success: true,
        appointment: {
          id: appointment.id,
          petId: appointment.petId,
          petName: appointment.pet.name,
          petSpecies: appointment.pet.species,
          owner: {
            name: appointment.pet.owner.name,
            phone: appointment.pet.owner.phone,
            email: appointment.pet.owner.email,
            emergencyPhone: appointment.pet.owner.emergencyContactPhone,
          },
          scheduledAt: appointment.scheduledAt.toISOString(),
          durationMinutes: appointment.durationMinutes,
          type: appointment.type,
          reason: appointment.reason,
          notes: appointment.notes,
          status: appointment.status,
          vet: appointment.vet ? {
            id: appointment.vet.id,
            name: `${appointment.vet.firstName} ${appointment.vet.lastName}`,
            email: appointment.vet.email,
          } : null,
          medicalRecords: appointment.medicalRecords.map((record) => ({
            id: record.id,
            diagnosis: record.diagnosis,
            createdAt: record.visitDate.toISOString(),
          })),
          invoices: appointment.invoices.map((inv) => ({
            id: inv.id,
            invoiceNumber: inv.invoiceNumber,
            status: inv.status,
            totalAmount: inv.totalAmount,
          })),
          reminderSentAt: appointment.reminderSentAt?.toISOString(),
          completedAt: appointment.completedAt?.toISOString(),
          createdAt: appointment.createdAt.toISOString(),
          updatedAt: appointment.updatedAt.toISOString(),
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    if (message === 'Appointment not found') {
      return {
        status: 404,
        body: {
          error: 'Not Found',
          message: 'Appointment not found',
        },
      }
    }

    logger.error('Get appointment error:', error)
    return {
      status: 400,
      body: {
        error: 'Failed to retrieve appointment',
        message,
      },
    }
  }
}
