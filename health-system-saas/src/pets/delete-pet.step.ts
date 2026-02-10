import { z } from 'zod'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { clerkAuth } from '../middlewares/auth.middleware'
import { petService } from '../services/pets/index.js'
import { emitEvent } from '../utils/emit'

/**
 * Delete Pet
 * DELETE /pets/:id
 * Soft deletes a pet (sets active = false) - staff only
 */
export const config = {
  name: 'DeletePet',
  type: 'api',
  method: 'DELETE',
  path: '/pets/:id',
  middleware: [clerkAuth],
  emits: ['pet.deleted'],
}

export const handler: Handlers['DeletePet'] = async (req, { emit, logger }) => {
  const { user, pathParams } = req as AuthenticatedRequest<typeof req.body>
  
  try {
    // Check permission - only staff can delete
    if (!user.permissions.includes('MANAGE_ALL_PETS')) {
      return {
        status: 403,
        body: {
          error: 'Forbidden',
          message: 'Only staff members can delete pets',
        },
      }
    }

    const deleted = await petService.deletePet(pathParams.id, user.clinicId!)

    logger.info('Pet deleted', { petId: pathParams.id, name: deleted.name })

    await emitEvent(emit, {
      topic: 'pet.deleted',
      data: {
        petId: deleted.id,
        name: deleted.name,
      },
    })

    return {
      status: 200,
      body: {
        success: true,
        message: 'Pet deleted successfully',
        pet: {
          id: deleted.id,
          name: deleted.name,
          active: deleted.active,
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete pet'
    if (message === 'Pet not found or does not belong to this clinic') {
      return {
        status: 404,
        body: {
          error: 'Not Found',
          message: 'Pet not found',
        },
      }
    }

    logger.error('Delete pet error:', error)
    return {
      status: 400,
      body: {
        error: 'Failed to delete pet',
        message,
      },
    }
  }
}
