import { z } from 'zod'
import { clerkAuth } from '../middlewares/auth.middleware'
import { STRING_LENGTHS } from '../constants/validation'
import { prisma } from '../lib/prisma'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { emitEvent } from '../utils/emit'

/**
 * Add Lab Result to Medical Record
 * POST /medical-records/:id/lab-results
 * VET only - add lab test result to a medical record
 */
export const config = {
  name: 'AddLabResult',
  type: 'api',
  method: 'POST',
  path: '/medical-records/:id/lab-results',
  middleware: [clerkAuth],
  bodySchema: z.object({
    testName: z.string().min(STRING_LENGTHS.MIN_NAME).max(STRING_LENGTHS.MAX_NAME),
    result: z.string().min(STRING_LENGTHS.MIN_SHORT).max(STRING_LENGTHS.MAX_REASON),
    unit: z.string().min(STRING_LENGTHS.MIN_SHORT).max(STRING_LENGTHS.MAX_SHORT),
    referenceRange: z.string().min(STRING_LENGTHS.MIN_SHORT).max(STRING_LENGTHS.MAX_NAME).optional(),
    notes: z.string().max(STRING_LENGTHS.MAX_REASON).optional(),
  }),
  emits: ['lab_result.created'],
}

export const handler: Handlers['AddLabResult'] = async (req, { emit, logger }) => {
  const { user, body, pathParams } = req as AuthenticatedRequest<typeof req.body>
  try {
    const recordId = pathParams.id

    // Check VET permission
    if (!user.permissions.includes('WRITE_MEDICAL_RECORDS') && !user.permissions.includes('DIAGNOSE')) {
      return {
        status: 403,
        body: {
          error: 'Forbidden',
          message: 'Only veterinarians can add lab results',
        },
      }
    }

    // Get medical record first
    const record = await prisma.medicalRecord.findUnique({
      where: { id: recordId },
    })

    if (!record || (user.clinicId && record.clinicId !== user.clinicId)) {
      return {
        status: 404,
        body: {
          error: 'Not Found',
          message: 'Medical record not found',
        },
      }
    }

    const labResult = await prisma.labResult.create({
      data: {
        medicalRecordId: recordId,
        petId: record.petId,
        testName: body.testName,
        testType: body.testName,
        results: body.result,
        uploadedBy: user.id,
        testDate: new Date(),
      },
    })

    // Emit event
    await emitEvent(emit, {
      topic: 'lab_result.created',
      data: {
        labResultId: labResult.id,
        recordId: labResult.medicalRecordId,
        testName: labResult.testName,
        timestamp: new Date().toISOString(),
      },
    })

    logger.info('Added lab result', { labResultId: labResult.id, recordId })

    return {
      status: 201,
      body: {
        success: true,
        data: {
          id: labResult.id,
          medicalRecordId: labResult.medicalRecordId,
          testName: labResult.testName,
          testType: labResult.testType,
          results: labResult.results,
          interpretation: labResult.interpretation,
          testDate: labResult.testDate.toISOString(),
          createdAt: labResult.createdAt.toISOString(),
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal Server Error'
    logger.error('Error adding lab result', { error: message })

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
