import { z } from 'zod'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { clerkAuth } from '../middlewares/auth.middleware'
import { petSpeciesSchema, petGenderSchema } from '../utils/validators'
import { petService } from '../services/pets/index.js'
import { emitEvent } from '../utils/emit'

/**
 * Create Pet
 * POST /pets
 * Creates a new pet profile in the clinic
 */
export const config = {
  name: 'CreatePet',
  type: 'api',
  method: 'POST',
  path: '/pets',
  middleware: [clerkAuth],
  bodySchema: z.object({
    name: z.string().min(1).max(100),
    species: petSpeciesSchema,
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
  emits: ['pet.created'],
}

export const handler: Handlers['CreatePet'] = async (req, { emit, logger }) => {
  const { user, body } = req as AuthenticatedRequest<typeof req.body>
  
  try {
    // Check permission
    if (!user.permissions.includes('ADD_PET') && !user.permissions.includes('MANAGE_ALL_PETS')) {
      return {
        status: 403,
        body: {
          error: 'Forbidden',
          message: 'You do not have permission to add pets',
        },
      }
    }

    // Pet owner may not have a clinic assigned, which is fine
    // They can add pets without clinic affiliation
    const clinicId = user.clinicId || null

    const pet = await petService.createPet(user.dbId || user.id, clinicId, {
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

    logger.info('Pet created', { petId: pet.id, name: pet.name, ownerId: pet.ownerId, clinicId })

    await emitEvent(emit, {
      topic: 'pet.created',
      data: {
        petId: pet.id,
        name: pet.name,
        species: pet.species,
        ownerId: pet.ownerId,
        clinicId: pet.clinicId,
      },
    })

    return {
      status: 201,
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
          owner: {
            id: pet.owner.id,
            name: pet.owner.name,
            phone: pet.owner.phone,
            email: pet.owner.email,
          },
          createdAt: pet.createdAt.toISOString(),
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create pet'
    logger.error('Create pet error:', error)
    return {
      status: 400,
      body: {
        error: 'Failed to create pet',
        message,
      },
    }
  }
}
