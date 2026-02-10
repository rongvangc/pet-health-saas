import { z } from 'zod'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { clerkAuth } from '../middlewares/auth.middleware'
import { petSpeciesSchema, petGenderSchema } from '../utils/validators'
import { petService } from '../services/pets/index.js'
import { emitEvent } from '../utils/emit'

/**
 * Update Pet
 * PUT /pets/:id
 * Updates pet information (staff only or pet owner for their own pet)
 */
export const config = {
  name: 'UpdatePet',
  type: 'api',
  method: 'PUT',
  path: '/pets/:id',
  middleware: [clerkAuth],
  bodySchema: z.object({
    name: z.string().min(1).max(100).optional(),
    species: petSpeciesSchema.optional(),
    breed: z.string().max(100).optional(),
    dateOfBirth: z.string().datetime().optional(),
    gender: petGenderSchema.optional(),
    weight: z.number().positive().optional(),
    color: z.string().max(100).optional(),
    microchipNumber: z.string().max(50).optional(),
    allergies: z.string().max(500).optional(),
    specialConditions: z.string().max(500).optional(),
    photoUrl: z.string().url().optional(),
  }),
  emits: ['pet.updated'],
}

export const handler: Handlers['UpdatePet'] = async (req, { emit, logger }) => {
  const { user, body, pathParams } = req as AuthenticatedRequest<typeof req.body>
  
  try {
    // Check permission
    if (!user.permissions.includes('MANAGE_ALL_PETS') && !user.permissions.includes('MANAGE_OWN_PETS')) {
      return {
        status: 403,
        body: {
          error: 'Forbidden',
          message: 'You do not have permission to update pets',
        },
      }
    }

    const updated = await petService.updatePet(pathParams.id, user.clinicId!, {
      name: body.name,
      species: body.species,
      breed: body.breed,
      dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : undefined,
      gender: body.gender,
      weight: body.weight,
      color: body.color,
      microchipNumber: body.microchipNumber,
      allergies: body.allergies,
      specialConditions: body.specialConditions,
      photoUrl: body.photoUrl,
    })

    logger.info('Pet updated', { petId: pathParams.id })

    await emitEvent(emit, {
      topic: 'pet.updated',
      data: {
        petId: updated.id,
        name: updated.name,
      },
    })

    return {
      status: 200,
      body: {
        success: true,
        pet: {
          id: updated.id,
          name: updated.name,
          species: updated.species,
          breed: updated.breed,
          dateOfBirth: updated.dateOfBirth,
          gender: updated.gender,
          weight: updated.weight,
          color: updated.color,
          microchipNumber: updated.microchipNumber,
          allergies: updated.allergies,
          specialConditions: updated.specialConditions,
          photoUrl: updated.photoUrl,
          updatedAt: updated.updatedAt.toISOString(),
        },
      },
    }
  } catch (error: any) {
    if (error.message === 'Pet not found or does not belong to this clinic') {
      return {
        status: 404,
        body: {
          error: 'Not Found',
          message: 'Pet not found',
        },
      }
    }

    logger.error('Update pet error:', error)
    return {
      status: 400,
      body: {
        error: 'Failed to update pet',
        message: error.message,
      },
    }
  }
}
