import { z } from 'zod'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { clerkAuth } from '../middlewares/auth.middleware'
import { petService } from '../services/pets/index.js'

/**
 * Get Pet Details
 * GET /pets/:id
 * Returns complete pet profile with recent appointments, medical records, and vaccinations
 */
export const config = {
  name: 'GetPet',
  type: 'api',
  method: 'GET',
  path: '/pets/:id',
  middleware: [clerkAuth],
  emits: [],
}

export const handler: Handlers['GetPet'] = async (req, { logger }) => {
  const { user, pathParams } = req as AuthenticatedRequest<typeof req.body>
  
  try {
    const pet = await petService.getPet(pathParams.id, user.clinicId)

    logger.info('Retrieved pet details', { petId: pathParams.id })

    return {
      status: 200,
      body: {
        success: true,
        pet: {
          id: pet.id,
          name: pet.name,
          species: pet.species,
          breed: pet.breed,
          dateOfBirth: pet.dateOfBirth,
          gender: pet.gender,
          weight: pet.weight,
          color: pet.color,
          microchipNumber: pet.microchipNumber,
          allergies: pet.allergies,
          specialConditions: pet.specialConditions,
          photoUrl: pet.photoUrl,
          active: pet.active,
          owner: {
            id: pet.owner.id,
            name: pet.owner.name,
            phone: pet.owner.phone,
            email: pet.owner.email,
            emergencyPhone: pet.owner.emergencyContactPhone,
          },
          recentAppointments: pet.appointments.map((apt) => ({
            id: apt.id,
            date: apt.scheduledAt.toISOString(),
            type: apt.type,
            status: apt.status,
          })),
          recentRecords: pet.medicalRecords.map((record) => ({
            id: record.id,
            date: record.visitDate.toISOString(),
            diagnosis: record.diagnosis,
            vetId: record.vetId,
          })),
          vaccinations: pet.vaccinations.map((vac) => ({
            id: vac.id,
            vaccineName: vac.vaccineName,
            dateAdministered: vac.dateAdministered.toISOString(),
            nextDueDate: vac.nextDueDate?.toISOString(),
          })),
          createdAt: pet.createdAt.toISOString(),
          updatedAt: pet.updatedAt.toISOString(),
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    if (message === 'Pet not found') {
      return {
        status: 404,
        body: {
          error: 'Not Found',
          message: 'Pet not found',
        },
      }
    }

    logger.error('Get pet error:', error)
    return {
      status: 400,
      body: {
        error: 'Failed to get pet',
        message,
      },
    }
  }
}
