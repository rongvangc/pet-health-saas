import { z } from 'zod'
import { prisma } from '../lib/prisma'
import { clerkAuth } from '../middlewares/auth.middleware'
import { APPOINTMENT_STATUSES } from '../constants/appointments'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { emitEvent } from '../utils/emit'

/**
 * Reschedule Appointment
 * POST /appointments/:id/reschedule
 * Moves an appointment to a new date/time
 */
export const config = {
  name: 'RescheduleAppointment',
  type: 'api',
  method: 'POST',
  path: '/appointments/:id/reschedule',
  middleware: [clerkAuth],
  bodySchema: z.object({
    newScheduledAt: z.string().datetime(),
    reason: z.string().max(500).optional(),
  }),
  emits: ['appointment.rescheduled'],
}

export const handler: Handlers['RescheduleAppointment'] = async (req, { emit, logger }) => {
  const { user, body, pathParams } = req as AuthenticatedRequest<typeof req.body>
  try {
    // Check permission
    if (!user.permissions.includes('RESCHEDULE_APPOINTMENT') && !user.permissions.includes('MANAGE_APPOINTMENTS')) {
      return {
        status: 403,
        body: {
          error: 'Forbidden',
          message: 'You do not have permission to reschedule appointments',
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

    if ([APPOINTMENT_STATUSES.COMPLETED, APPOINTMENT_STATUSES.CANCELLED, APPOINTMENT_STATUSES.NO_SHOW].includes(appointment.status as any)) {
      return {
        status: 400,
        body: {
          error: 'Bad Request',
          message: `Cannot reschedule ${appointment.status} appointment`,
        },
      }
    }

    const newScheduledAt = new Date(body.newScheduledAt)

    // Check vet availability at new time
    if (appointment.vetId) {
      const conflict = await prisma.appointment.findFirst({
        where: {
          id: { not: pathParams.id },
          vetId: appointment.vetId,
          clinicId: user.clinicId,
          status: { not: APPOINTMENT_STATUSES.CANCELLED },
          scheduledAt: {
            gte: new Date(newScheduledAt.getTime() - 30 * 60 * 1000),
            lte: new Date(
              newScheduledAt.getTime() + appointment.durationMinutes * 60 * 1000
            ),
          },
        },
      })

      if (conflict) {
        return {
          status: 409,
          body: {
            error: 'Conflict',
            message: 'Vet is not available at new time',
          },
        }
      }
    }

    const rescheduled = await prisma.appointment.update({
      where: { id: pathParams.id },
      data: {
        scheduledAt: newScheduledAt,
        notes: body.reason ? `${appointment.notes || ''}\nRescheduled: ${body.reason}` : appointment.notes,
      },
      include: {
        pet: { include: { owner: true } },
        vet: true,
      },
    })

    logger.info('Appointment rescheduled', { appointmentId: pathParams.id })

    await emitEvent(emit, {
      topic: 'appointment.rescheduled',
      data: {
        appointmentId: rescheduled.id,
        petId: rescheduled.petId,
        petName: rescheduled.pet.name,
        ownerEmail: rescheduled.pet.owner.email,
        oldScheduledAt: rescheduled.scheduledAt.toISOString(),
        newScheduledAt: body.newScheduledAt,
        reason: body.reason,
      },
    })

    return {
      status: 200,
      body: {
        success: true,
        message: 'Appointment rescheduled successfully',
        appointment: {
          id: rescheduled.id,
          petName: rescheduled.pet.name,
          newScheduledAt: rescheduled.scheduledAt.toISOString(),
          vet: rescheduled.vet ? {
            id: rescheduled.vet.id,
            name: `${rescheduled.vet.firstName} ${rescheduled.vet.lastName}`,
          } : null,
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

    logger.error('Reschedule appointment error:', error)
    return {
      status: 400,
      body: {
        error: 'Failed to reschedule appointment',
        message,
      },
    }
  }
}
