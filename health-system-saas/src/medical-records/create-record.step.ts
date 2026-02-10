import { z } from 'zod'
import { clerkAuth } from '../middlewares/auth.middleware'
import { medicalRecordSchema } from '../utils/validators'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { medicalRecordService } from '../services/medical-records/index.js'
import { emitEvent } from '../utils/emit'

/**
 * Create Medical Record
 * POST /medical-records
 * VET only - creates new medical record for a pet visit
 */
export const config = {
  name: 'CreateMedicalRecord',
  type: 'api',
  method: 'POST',
  path: '/medical-records',
  middleware: [clerkAuth],
  bodySchema: z.object({
    petId: z.string(),
    appointmentId: z.string().optional(),
    ...medicalRecordSchema.shape,
  }),
  emits: ['medical_record.created'],
}

export const handler: Handlers['CreateMedicalRecord'] = async (req, { emit, logger }) => {
  const { user, body } = req as AuthenticatedRequest<typeof req.body>
  try {
    // Check VET permission
    if (!user.permissions.includes('WRITE_MEDICAL_RECORDS') && !user.permissions.includes('DIAGNOSE')) {
      return {
        status: 403,
        body: {
          error: 'Forbidden',
          message: 'Only veterinarians can create medical records',
        },
      }
    }

    const record = await medicalRecordService.createMedicalRecord(user.id, user.clinicId!, {
      petId: body.petId,
      appointmentId: body.appointmentId,
      chiefComplaint: body.chiefComplaint,
      symptoms: body.symptoms,
      diagnosis: body.diagnosis,
      treatmentPlan: body.treatmentPlan,
      notes: body.notes,
    })

    logger.info('Medical record created', { recordId: record.id, petId: record.petId })

    await emitEvent(emit, {
      topic: 'medical_record.created',
      data: {
        recordId: record.id,
        petId: record.petId,
        vetId: user.id,
        diagnosis: record.diagnosis,
      },
    })

    return {
      status: 201,
      body: {
        success: true,
        record: {
          id: record.id,
          petId: record.petId,
          petName: record.pet.name,
          appointmentId: record.appointmentId,
          visitDate: record.visitDate.toISOString(),
          chiefComplaint: record.chiefComplaint,
          symptoms: record.symptoms,
          diagnosis: record.diagnosis,
          treatmentPlan: record.treatmentPlan,
          notes: record.notes,
          vet: {
            id: record.vet.id,
            name: `${record.vet.firstName} ${record.vet.lastName}`,
          },
          createdAt: record.createdAt.toISOString(),
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    logger.error('Create medical record error:', error)
    return {
      status: 400,
      body: {
        error: 'Failed to create medical record',
        message: message,
      },
    }
  }
}
