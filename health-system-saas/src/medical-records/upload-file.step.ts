import { z } from 'zod'
import { clerkAuth } from '../middlewares/auth.middleware'
import { STAFF_ROLES } from '../constants/roles'
import { STRING_LENGTHS } from '../constants/validation'
import { prisma } from '../lib/prisma'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { emitEvent } from '../utils/emit'

/**
 * Upload Medical File to Record
 * POST /medical-records/:id/files
 * VET/STAFF - attach medical images, reports, etc to a record
 */
export const config = {
  name: 'UploadMedicalFile',
  type: 'api',
  method: 'POST',
  path: '/medical-records/:id/files',
  middleware: [clerkAuth],
  bodySchema: z.object({
    fileName: z.string().min(STRING_LENGTHS.MIN_SHORT).max(255),
    fileType: z.string().min(STRING_LENGTHS.MIN_SHORT).max(STRING_LENGTHS.MAX_SHORT),
    fileSize: z.number().positive(),
    fileUrl: z.string().url(),
    description: z.string().max(STRING_LENGTHS.MAX_REASON).optional(),
  }),
  emits: ['medical_file.uploaded'],
}

export const handler: Handlers['UploadMedicalFile'] = async (req, { emit, logger }) => {
  const { user, body, pathParams } = req as AuthenticatedRequest<typeof req.body>
  try {
    const recordId = pathParams.id

    // Check permission - VET/STAFF can upload
    if (!STAFF_ROLES.includes(user.role as any)) {
      return {
        status: 403,
        body: {
          error: 'Forbidden',
          message: 'Only staff can upload medical files',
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

    const medicalFile = await prisma.medicalFile.create({
      data: {
        medicalRecordId: recordId,
        petId: record.petId,
        fileName: body.fileName,
        fileType: body.fileType,
        fileSize: body.fileSize,
        fileUrl: body.fileUrl,
        uploadedBy: user.id,
      },
    })

    // Emit event
    await emitEvent(emit, {
      topic: 'medical_file.uploaded',
      data: {
        fileId: medicalFile.id,
        recordId: medicalFile.medicalRecordId,
        fileName: medicalFile.fileName,
        fileSize: medicalFile.fileSize,
        timestamp: new Date().toISOString(),
      },
    })

    logger.info('Uploaded medical file', { fileId: medicalFile.id, recordId })

    return {
      status: 201,
      body: {
        success: true,
        data: {
          id: medicalFile.id,
          medicalRecordId: medicalFile.medicalRecordId,
          fileName: medicalFile.fileName,
          fileType: medicalFile.fileType,
          fileSize: medicalFile.fileSize,
          fileUrl: medicalFile.fileUrl,
          uploadedAt: medicalFile.uploadedAt.toISOString(),
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal Server Error'
    logger.error('Error uploading medical file', { error: message })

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
