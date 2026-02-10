import { z } from 'zod'
import { prisma } from '../lib/prisma'
import { clerkAuth } from '../middlewares/auth.middleware'
import { APPOINTMENT_STATUSES } from '../constants/appointments'
import { STRING_LENGTHS } from '../constants/validation'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { emitEvent } from '../utils/emit'

/**
 * Check-in Appointment
 * POST /appointments/:id/check-in
 * Marks appointment as in_progress when pet arrives
 */
export const config = {
  name: 'CheckinAppointment',
  type: 'api',
  method: 'POST',
  path: '/appointments/:id/check-in',
  middleware: [clerkAuth],
  bodySchema: z.object({
    notes: z.string().max(STRING_LENGTHS.MAX_REASON).optional(),
  }),
  emits: ['appointment.checked_in'],
}

export const handler: Handlers['CheckinAppointment'] = async (req, { emit, logger }) => {
  const { user, body, pathParams } = req as AuthenticatedRequest<typeof req.body>
  try {
    // Check permission - receptionist/vet can check-in
    if (!user.permissions.includes('MANAGE_APPOINTMENTS')) {
      return {
        status: 403,
        body: {
          error: 'Forbidden',
          message: 'You do not have permission to check-in appointments',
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

    if (appointment.status !== APPOINTMENT_STATUSES.CONFIRMED && appointment.status !== APPOINTMENT_STATUSES.SCHEDULED) {
      return {
        status: 400,
        body: {
          error: 'Bad Request',
          message: `Cannot check in ${appointment.status} appointment`,
        },
      }
    }

    const checkedIn = await prisma.appointment.update({
      where: { id: pathParams.id },
      data: { status: APPOINTMENT_STATUSES.IN_PROGRESS },
      include: {
        pet: { include: { owner: true } },
        vet: true,
      },
    })

    logger.info('Appointment checked in', { appointmentId: pathParams.id })

    await emitEvent(emit, {
      topic: 'appointment.checked_in',
      data: {
        appointmentId: checkedIn.id,
        petId: checkedIn.petId,
        petName: checkedIn.pet.name,
        vetId: checkedIn.vetId,
        checkedInAt: new Date().toISOString(),
      },
    })

    return {
      status: 200,
      body: {
        success: true,
        message: 'Appointment checked in',
        appointment: {
          id: checkedIn.id,
          petName: checkedIn.pet.name,
          status: checkedIn.status,
          vet: checkedIn.vet ? {
            id: checkedIn.vet.id,
            name: `${checkedIn.vet.firstName} ${checkedIn.vet.lastName}`,
          } : null,
          checkedInAt: new Date().toISOString(),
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

    logger.error('Check-in appointment error:', error)
    return {
      status: 400,
      body: {
        error: 'Failed to check-in appointment',
        message,
      },
    }
  }
}
