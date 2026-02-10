import { z } from 'zod'
import { clerkAuth } from '../middlewares/auth.middleware'
import { STRING_LENGTHS } from '../constants/validation'
import { prisma } from '../lib/prisma'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { emitEvent } from '../utils/emit'

/**
 * Update Medical Record
 * PATCH /medical-records/:id
 * VET only - update medical record details
 */
export const config = {
  name: 'UpdateMedicalRecord',
  type: 'api',
  method: 'PATCH',
  path: '/medical-records/:id',
  middleware: [clerkAuth],
  bodySchema: z.object({
    chiefComplaint: z.string().min(STRING_LENGTHS.MIN_ADDRESS).max(STRING_LENGTHS.MAX_REASON).optional(),
    symptoms: z.string().min(STRING_LENGTHS.MIN_ADDRESS).max(STRING_LENGTHS.MAX_NOTES).optional(),
    diagnosis: z.string().min(STRING_LENGTHS.MIN_ADDRESS).max(STRING_LENGTHS.MAX_NOTES).optional(),
    treatmentPlan: z.string().min(STRING_LENGTHS.MIN_ADDRESS).max(STRING_LENGTHS.MAX_LONG_NOTES).optional(),
    notes: z.string().max(STRING_LENGTHS.MAX_LONG_NOTES).optional(),
  }),
  emits: ['medical_record.updated'],
}

export const handler: Handlers['UpdateMedicalRecord'] = async (req, { emit, logger }) => {
  const { user, body, pathParams } = req as AuthenticatedRequest<typeof req.body>
  try {
    const recordId = pathParams.id

    // Check VET permission
    if (!user.permissions.includes('WRITE_MEDICAL_RECORDS') && !user.permissions.includes('DIAGNOSE')) {
      return {
        status: 403,
        body: {
          error: 'Forbidden',
          message: 'Only veterinarians can update medical records',
        },
      }
    }

    const record = await prisma.medicalRecord.update({
      where: { id: recordId },
      data: {
        ...(body.chiefComplaint && { chiefComplaint: body.chiefComplaint }),
        ...(body.symptoms && { symptoms: body.symptoms }),
        ...(body.diagnosis && { diagnosis: body.diagnosis }),
        ...(body.treatmentPlan && { treatmentPlan: body.treatmentPlan }),
        ...(body.notes && { notes: body.notes }),
      },
    })

    // Emit event
    await emitEvent(emit, {
      topic: 'medical_record.updated',
      data: {
        recordId: record.id,
        petId: record.petId,
        vetId: user.id,
        diagnosis: record.diagnosis,
        timestamp: new Date().toISOString(),
      },
    })

    logger.info('Updated medical record', { recordId, petId: record.petId })

    return {
      status: 200,
      body: {
        success: true,
        data: {
          id: record.id,
          petId: record.petId,
          vetId: record.vetId,
          visitDate: record.visitDate.toISOString(),
          chiefComplaint: record.chiefComplaint,
          symptoms: record.symptoms,
          diagnosis: record.diagnosis,
          treatmentPlan: record.treatmentPlan,
          notes: record.notes,
          updatedAt: record.updatedAt.toISOString(),
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal Server Error'
    logger.error('Error updating medical record', { error: message })

    if (message.includes('not found')) {
      return {
        status: 404,
        body: { error: 'Not Found', message: 'Medical record not found' },
      }
    }

    return {
      status: 500,
      body: { error: 'Internal Server Error', message },
    }
  }
}
