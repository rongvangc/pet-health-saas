import { z } from 'zod'
import { prisma } from '../lib/prisma'
import { clerkAuth } from '../middlewares/auth.middleware'
import { appointmentDateTimeSchema } from '../utils/validators'
import { APPOINTMENT_STATUSES, DEFAULT_APPOINTMENT_DURATION } from '../constants/appointments'
import { USER_ROLES } from '../constants/roles'
import { APPOINTMENT_VALIDATION, STRING_LENGTHS } from '../constants/validation'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { emitEvent } from '../utils/emit'

/**
 * Create Appointment
 * POST /appointments
 * Books a new appointment for a pet
 */
export const config = {
  name: 'CreateAppointment',
  type: 'api',
  method: 'POST',
  path: '/appointments',
  middleware: [clerkAuth],
  bodySchema: z.object({
    petId: z.string(),
    scheduledAt: appointmentDateTimeSchema,
    durationMinutes: z.number().int().min(APPOINTMENT_VALIDATION.DURATION_MIN).max(APPOINTMENT_VALIDATION.DURATION_MAX).optional().default(APPOINTMENT_VALIDATION.DEFAULT_DURATION),
    type: z.string().min(STRING_LENGTHS.MIN_SHORT).max(STRING_LENGTHS.MAX_SHORT),
    reason: z.string().max(STRING_LENGTHS.MAX_REASON).optional(),
    vetId: z.string().optional(),
    notes: z.string().max(STRING_LENGTHS.MAX_NOTES).optional(),
  }),
  emits: ['appointment.created'],
}

export const handler: Handlers['CreateAppointment'] = async (req, { emit, logger }) => {
  const { user, body } = req as AuthenticatedRequest<typeof req.body>
  try {
    // Check permission
    if (!user.permissions.includes('BOOK_APPOINTMENT') && !user.permissions.includes('MANAGE_APPOINTMENTS')) {
      return {
        status: 403,
        body: {
          error: 'Forbidden',
          message: 'You do not have permission to book appointments',
        },
      }
    }

    // Verify pet exists and belongs to clinic
    const pet = await prisma.pet.findUnique({
      where: { id: body.petId },
      include: { owner: true },
    })

    if (!pet || pet.clinicId !== user.clinicId) {
      return {
        status: 404,
        body: {
          error: 'Not Found',
          message: 'Pet not found',
        },
      }
    }

    // Check vet availability if specified
    if (body.vetId) {
      const vet = await prisma.user.findUnique({
        where: { id: body.vetId },
      })

      if (!vet || vet.role !== USER_ROLES.VET) {
        return {
          status: 404,
          body: {
            error: 'Not Found',
            message: 'Vet not found',
          },
        }
      }

      // Check for conflicting appointments
      const duration: number = typeof body.durationMinutes === 'number'
        ? body.durationMinutes
        : DEFAULT_APPOINTMENT_DURATION
      const durationInMs = duration * 60 * 1000
      const conflict = await prisma.appointment.findFirst({
        where: {
          vetId: body.vetId,
          clinicId: user.clinicId,
          status: { not: APPOINTMENT_STATUSES.CANCELLED },
          scheduledAt: {
            gte: new Date(new Date(body.scheduledAt).getTime() - 30 * 60 * 1000), // 30 min before
            lte: new Date(new Date(body.scheduledAt).getTime() + durationInMs),
          },
        },
      })

      if (conflict) {
        return {
          status: 409,
          body: {
            error: 'Conflict',
            message: 'Vet is not available at this time',
          },
        }
      }
    }

    // Create appointment
    const durationMinutes: number = typeof body.durationMinutes === 'number'
      ? body.durationMinutes
      : DEFAULT_APPOINTMENT_DURATION
    const appointment = await prisma.appointment.create({
      data: {
        petId: body.petId,
        clinicId: user.clinicId,
        scheduledAt: new Date(body.scheduledAt),
        durationMinutes,
        type: body.type,
        reason: body.reason,
        notes: body.notes,
        vetId: body.vetId,
        status: APPOINTMENT_STATUSES.SCHEDULED,
      },
      include: {
        pet: { include: { owner: true } },
        vet: true,
      },
    })

    logger.info('Appointment created', {
      appointmentId: appointment.id,
      petId: appointment.petId,
      scheduledAt: appointment.scheduledAt,
    })

    await emitEvent(emit, {
      topic: 'appointment.created',
      data: {
        appointmentId: appointment.id,
        petId: appointment.petId,
        petName: appointment.pet.name,
        ownerId: appointment.pet.owner.id,
        ownerEmail: appointment.pet.owner.email,
        scheduledAt: appointment.scheduledAt.toISOString(),
        vetId: appointment.vetId,
      },
    })

    return {
      status: 201,
      body: {
        success: true,
        appointment: {
          id: appointment.id,
          petId: appointment.petId,
          petName: appointment.pet.name,
          scheduledAt: appointment.scheduledAt.toISOString(),
          durationMinutes: appointment.durationMinutes,
          type: appointment.type,
          reason: appointment.reason,
          status: appointment.status,
          vetId: appointment.vetId,
          vet: appointment.vet ? {
            id: appointment.vet.id,
            name: `${appointment.vet.firstName} ${appointment.vet.lastName}`,
          } : null,
          owner: {
            name: appointment.pet.owner.name,
            phone: appointment.pet.owner.phone,
            email: appointment.pet.owner.email,
          },
          createdAt: appointment.createdAt.toISOString(),
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    logger.error('Create appointment error:', error)

    let statusCode = 400
    let errorMessage = message

    if (message.includes('Pet not found')) {
      statusCode = 404
      errorMessage = 'Pet not found'
    } else if (message.includes('Vet')) {
      statusCode = 400
      errorMessage = message
    }

    return {
      status: statusCode,
      body: {
        error: 'Failed to create appointment',
        message: errorMessage,
      },
    }
  }
}
