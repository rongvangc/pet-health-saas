import { z } from 'zod'
import { clerkAuth } from '../middlewares/auth.middleware'
import { prescriptionSchema } from '../utils/validators'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { emitEvent } from '../utils/emit'
import { medicalRecordService } from '../services/medical-records/index.js'

/**
 * Add Prescription to Medical Record
 * POST /medical-records/:id/prescriptions
 * VET only - add prescription to a medical record
 */
export const config = {
  name: 'AddPrescription',
  type: 'api',
  method: 'POST',
  path: '/medical-records/:id/prescriptions',
  middleware: [clerkAuth],
  bodySchema: prescriptionSchema,
  emits: ['prescription.created'],
}

export const handler: Handlers['AddPrescription'] = async (req, { emit, logger }) => {
  const { user, body, pathParams } = req as AuthenticatedRequest<typeof req.body>
  try {
    const recordId = pathParams.id

    // Check VET permission
    if (!user.permissions.includes('WRITE_MEDICAL_RECORDS') && !user.permissions.includes('DIAGNOSE')) {
      return {
        status: 403,
        body: {
          error: 'Forbidden',
          message: 'Only veterinarians can add prescriptions',
        },
      }
    }

    const prescription = await medicalRecordService.addPrescription(recordId, user.clinicId, {
      medication: body.medication,
      dosage: body.dosage,
      frequency: body.frequency,
      duration: body.duration,
      instructions: body.instructions,
    })

    // Emit event
    await emitEvent(emit, {
      topic: 'prescription.created',
      data: {
        prescriptionId: prescription.id,
        recordId: prescription.medicalRecordId,
        medicationName: prescription.medicationName,
        timestamp: new Date().toISOString(),
      },
    })

    logger.info('Added prescription', { prescriptionId: prescription.id, recordId })

    return {
      status: 201,
      body: {
        success: true,
        data: {
          id: prescription.id,
          medicalRecordId: prescription.medicalRecordId,
          medicationName: prescription.medicationName,
          dosage: prescription.dosage,
          frequency: prescription.frequency,
          durationDays: prescription.durationDays,
          instructions: prescription.instructions,
          createdAt: prescription.createdAt.toISOString(),
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal Server Error'
    logger.error('Error adding prescription', { error: message })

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
