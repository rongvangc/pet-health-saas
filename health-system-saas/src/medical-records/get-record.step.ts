import { clerkAuth } from '../middlewares/auth.middleware'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { medicalRecordService } from '../services/medical-records/index.js'

/**
 * Get Medical Record
 * GET /medical-records/:id
 * Retrieve detailed medical record with all associated data
 */
export const config = {
  name: 'GetMedicalRecord',
  type: 'api',
  method: 'GET',
  path: '/medical-records/:id',
  middleware: [clerkAuth],
  emits: [],
}

export const handler: Handlers['GetMedicalRecord'] = async (req, { logger }) => {
  const { user, pathParams } = req as AuthenticatedRequest
  try {
    const recordId = pathParams.id

    // Get medical record
    const record = await medicalRecordService.getMedicalRecord(recordId, user.clinicId!)

    // Check permission - VET/STAFF can see all, PET_OWNER only their own pets
    if (user.role === 'PET_OWNER') {
      if (record.pet.ownerId !== user.id) {
        return {
          status: 403,
          body: {
            error: 'Forbidden',
            message: 'You can only view medical records for your own pets',
          },
        }
      }
    }

    logger.info('Retrieved medical record', { recordId, petId: record.petId })

    return {
      status: 200,
      body: {
        success: true,
        data: {
          id: record.id,
          petId: record.petId,
          petName: record.pet.name,
          appointmentId: record.appointmentId,
          vetId: record.vetId,
          vetName: `${record.vet.firstName} ${record.vet.lastName}`,
          visitDate: record.visitDate.toISOString(),
          chiefComplaint: record.chiefComplaint,
          symptoms: record.symptoms,
          diagnosis: record.diagnosis,
          treatmentPlan: record.treatmentPlan,
          notes: record.notes,
          prescriptions: record.prescriptions.map((p: (typeof record.prescriptions)[number]) => ({
            id: p.id,
            medicationName: p.medicationName,
            dosage: p.dosage,
            frequency: p.frequency,
            durationDays: p.durationDays,
            instructions: p.instructions,
            createdAt: p.createdAt.toISOString(),
          })),
          labResults: record.labResults.map((lr: (typeof record.labResults)[number]) => ({
            id: lr.id,
            testName: lr.testName,
            testType: lr.testType,
            results: lr.results,
            interpretation: lr.interpretation,
            testDate: lr.testDate.toISOString(),
            receivedDate: lr.receivedDate ? lr.receivedDate.toISOString() : null,
            createdAt: lr.createdAt.toISOString(),
          })),
          medicalFiles: record.medicalFiles.map((mf: (typeof record.medicalFiles)[number]) => ({
            id: mf.id,
            fileName: mf.fileName,
            fileType: mf.fileType,
            fileSize: mf.fileSize,
            fileUrl: mf.fileUrl,
            uploadedAt: mf.uploadedAt.toISOString(),
          })),
          createdAt: record.createdAt.toISOString(),
          updatedAt: record.updatedAt.toISOString(),
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal Server Error'
    logger.error('Error retrieving medical record', { error: message })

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
