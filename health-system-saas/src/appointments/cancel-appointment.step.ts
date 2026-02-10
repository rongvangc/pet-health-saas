import { z } from 'zod'
import { prisma } from '../lib/prisma'
import { clerkAuth } from '../middlewares/auth.middleware'
import { APPOINTMENT_STATUSES } from '../constants/appointments'
import { STRING_LENGTHS } from '../constants/validation'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { emitEvent } from '../utils/emit'

/**
 * Cancel Appointment
 * POST /appointments/:id/cancel
 * Cancels an appointment
 */
export const config = {
  name: 'CancelAppointment',
  type: 'api',
  method: 'POST',
  path: '/appointments/:id/cancel',
  middleware: [clerkAuth],
  bodySchema: z.object({
    reason: z.string().max(STRING_LENGTHS.MAX_REASON).optional(),
  }),
  emits: ['appointment.cancelled'],
}

export const handler: Handlers['CancelAppointment'] = async (req, { emit, logger }) => {
  const { user, body, pathParams } = req as AuthenticatedRequest<typeof req.body>
  try {
    // Check permission
    if (!user.permissions.includes('CANCEL_APPOINTMENT') && !user.permissions.includes('MANAGE_APPOINTMENTS')) {
      return {
        status: 403,
        body: {
          error: 'Forbidden',
          message: 'You do not have permission to cancel appointments',
        },
      }
    }

    const appointment = await prisma.appointment.findUnique({
      where: { id: pathParams.id },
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

    if (appointment.status === APPOINTMENT_STATUSES.CANCELLED) {
      return {
        status: 400,
        body: {
          error: 'Bad Request',
          message: 'Appointment is already cancelled',
        },
      }
    }

    if (appointment.status === APPOINTMENT_STATUSES.COMPLETED) {
      return {
        status: 400,
        body: {
          error: 'Bad Request',
          message: 'Cannot cancel completed appointment',
        },
      }
    }

    const cancelled = await prisma.appointment.update({
      where: { id: pathParams.id },
      data: {
        status: APPOINTMENT_STATUSES.CANCELLED,
        notes: body.reason ? `${appointment.notes || ''}\nCancellation reason: ${body.reason}` : appointment.notes,
      },
      include: {
        pet: { include: { owner: true } },
      },
    })

    logger.info('Appointment cancelled', { appointmentId: pathParams.id })

    await emitEvent(emit, {
      topic: 'appointment.cancelled',
      data: {
        appointmentId: cancelled.id,
        petId: cancelled.petId,
        petName: cancelled.pet.name,
        ownerEmail: cancelled.pet.owner.email,
        scheduledAt: cancelled.scheduledAt.toISOString(),
        reason: body.reason,
      },
    })

    return {
      status: 200,
      body: {
        success: true,
        message: 'Appointment cancelled successfully',
        appointment: {
          id: cancelled.id,
          status: cancelled.status,
          cancelledAt: new Date().toISOString(),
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

    logger.error('Cancel appointment error:', error)
    return {
      status: 400,
      body: {
        error: 'Failed to cancel appointment',
        message,
      },
    }
  }
}
