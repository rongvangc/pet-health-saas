import { z } from 'zod'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { clerkAuth } from '../middlewares/auth.middleware'
import { petService } from '../services/pets/index.js'

/**
 * Get Pet Medical History
 * GET /pets/:id/history
 * Returns complete medical timeline: appointments, records, vaccinations, lab results
 */
export const config = {
  name: 'GetPetHistory',
  type: 'api',
  method: 'GET',
  path: '/pets/:id/history',
  middleware: [clerkAuth],
  emits: [],
}

export const handler: Handlers['GetPetHistory'] = async (req, { logger }) => {
  const { user, pathParams } = req as AuthenticatedRequest<typeof req.body>
  
  try {
    const history = await petService.getPetMedicalHistory(pathParams.id, user.clinicId!)

    logger.info('Retrieved pet medical history', { petId: pathParams.id })

    return {
      status: 200,
      body: {
        success: true,
        data: {
          pet: {
            id: history.pet.id,
            name: history.pet.name,
            species: history.pet.species,
            breed: history.pet.breed,
            dateOfBirth: history.pet.dateOfBirth,
          },
          summary: {
            totalAppointments: history.appointments.length,
            totalMedicalRecords: history.medicalRecords.length,
            totalPrescriptions: history.prescriptions.length,
            totalVaccinations: history.vaccinations.length,
            totalLabResults: history.labResults.length,
          },
          appointments: history.appointments.map((apt) => ({
            id: apt.id,
            date: apt.scheduledAt.toISOString(),
            type: apt.type,
            status: apt.status,
            reason: apt.reason,
            notes: apt.notes,
            vet: apt.vet ? { id: apt.vet.id, name: `${apt.vet.firstName} ${apt.vet.lastName}` } : null,
          })),
          medicalRecords: history.medicalRecords.map((record) => ({
            id: record.id,
            date: record.visitDate.toISOString(),
            chiefComplaint: record.chiefComplaint,
            symptoms: record.symptoms,
            diagnosis: record.diagnosis,
            treatmentPlan: record.treatmentPlan,
            notes: record.notes,
            vet: { id: record.vet.id, name: `${record.vet.firstName} ${record.vet.lastName}` },
          })),
          prescriptions: history.prescriptions.map((presc) => ({
            id: presc.id,
            medicationName: presc.medicationName,
            dosage: presc.dosage,
            frequency: presc.frequency,
            durationDays: presc.durationDays,
            instructions: presc.instructions,
            prescribedDate: presc.createdAt.toISOString(),
          })),
          vaccinations: history.vaccinations.map((vac) => ({
            id: vac.id,
            vaccineName: vac.vaccineName,
            batchNumber: vac.batchNumber,
            dateAdministered: vac.dateAdministered.toISOString(),
            nextDueDate: vac.nextDueDate?.toISOString(),
            administeredBy: vac.administeredBy,
          })),
          labResults: history.labResults.map((result) => ({
            id: result.id,
            testType: result.testType,
            results: result.results,
            uploadedAt: result.createdAt.toISOString(),
          })),
          timeline: history.timeline.map((event: any) => ({
            date: event.date.toISOString(),
            type: event.type,
            summary: generateTimelineSummary(event),
          })),
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to retrieve pet history'
    if (message === 'Pet not found') {
      return {
        status: 404,
        body: {
          error: 'Not Found',
          message: 'Pet not found',
        },
      }
    }

    logger.error('Get pet history error:', error)
    return {
      status: 400,
      body: {
        error: 'Failed to retrieve pet history',
        message,
      },
    }
  }
}

/**
 * Helper function to generate timeline summary
 */
function generateTimelineSummary(event: any): string {
  switch (event.type) {
    case 'appointment':
      return `${event.status} appointment - ${event.data.type}`
    case 'medical_record':
      return `Medical visit - Diagnosis: ${event.diagnosis}`
    case 'vaccination':
      return `Vaccination - ${event.vaccine}`
    default:
      return 'Medical event'
  }
}
