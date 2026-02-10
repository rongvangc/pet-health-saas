import { z } from 'zod'
import { prisma } from '../lib/prisma'
import { clerkAuth } from '../middlewares/auth.middleware'
import { APPOINTMENT_STATUS_VALUES } from '../constants/appointments'
import { APPOINTMENT_VALIDATION, STRING_LENGTHS } from '../constants/validation'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { emitEvent } from '../utils/emit'

/**
 * Update Appointment
 * PUT /appointments/:id
 * Updates appointment details (reschedule, assign vet, update type, etc)
 */
export const config = {
  name: 'UpdateAppointment',
  type: 'api',
  method: 'PUT',
  path: '/appointments/:id',
  middleware: [clerkAuth],
  bodySchema: z.object({
    scheduledAt: z.string().datetime().optional(),
    durationMinutes: z.number().int().min(APPOINTMENT_VALIDATION.DURATION_MIN).max(APPOINTMENT_VALIDATION.DURATION_MAX).optional(),
    type: z.string().max(STRING_LENGTHS.MAX_SHORT).optional(),
    reason: z.string().max(STRING_LENGTHS.MAX_REASON).optional(),
    vetId: z.string().optional(),
    notes: z.string().max(STRING_LENGTHS.MAX_NOTES).optional(),
    status: z.enum(APPOINTMENT_STATUS_VALUES).optional(),
  }),
  emits: ['appointment.updated'],
}

export const handler: Handlers['UpdateAppointment'] = async (req, { emit, logger }) => {
  const { user, body, pathParams } = req as AuthenticatedRequest<typeof req.body>
  try {
    // Check permission
    if (!user.permissions.includes('MANAGE_APPOINTMENTS')) {
      return {
        status: 403,
        body: {
          error: 'Forbidden',
          message: 'You do not have permission to update appointments',
        },
      }
    }

    // Build update data object
    const updateData: any = {}
    if (body.scheduledAt) updateData.scheduledAt = new Date(body.scheduledAt)
    if (body.durationMinutes !== undefined) updateData.durationMinutes = body.durationMinutes
    if (body.type) updateData.type = body.type
    if (body.reason !== undefined) updateData.reason = body.reason
    if (body.vetId !== undefined) updateData.vetId = body.vetId || null
    if (body.notes !== undefined) updateData.notes = body.notes
    if (body.status) updateData.status = body.status

    const updated = await prisma.appointment.update({
      where: { id: pathParams.id },
      data: updateData,
    })

    logger.info('Appointment updated', { appointmentId: pathParams.id })

    await emitEvent(emit, {
      topic: 'appointment.updated',
      data: {
        appointmentId: updated.id,
        petId: updated.petId,
        status: updated.status,
        scheduledAt: updated.scheduledAt.toISOString(),
      },
    })

    return {
      status: 200,
      body: {
        success: true,
        appointment: {
          id: updated.id,
          scheduledAt: updated.scheduledAt.toISOString(),
          durationMinutes: updated.durationMinutes,
          type: updated.type,
          reason: updated.reason,
          status: updated.status,
          vetId: updated.vetId,
          updatedAt: updated.updatedAt.toISOString(),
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

    logger.error('Update appointment error:', error)
    return {
      status: 400,
      body: {
        error: 'Failed to update appointment',
        message,
      },
    }
  }
}
