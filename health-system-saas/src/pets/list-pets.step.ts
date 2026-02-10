import { z } from 'zod'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { clerkAuth } from '../middlewares/auth.middleware'
import { petSpeciesSchema } from '../utils/validators'
import { PAGINATION } from '../constants/validation'
import { prisma } from '../lib/prisma'

/**
 * List Pets
 * GET /pets
 * Returns list of pets based on user role and clinic
 * PET_OWNER sees only their pets, STAFF sees all clinic pets
 */
export const config = {
  name: 'ListPets',
  type: 'api',
  method: 'GET',
  path: '/pets',
  middleware: [clerkAuth],
  queryParams: [
    { name: 'page', description: 'Page number (default: 1)' },
    { name: 'limit', description: 'Items per page (default: 20, max: 100)' },
    { name: 'search', description: 'Search by pet name' },
    { name: 'species', description: 'Filter by species' },
    { name: 'active', description: 'Filter by active status (default: true)' },
  ],
  emits: [],
}

export const handler: Handlers['ListPets'] = async (req, { logger }) => {
  const { user, queryParams } = req as AuthenticatedRequest<typeof req.body>
  
  try {
    // Parse query parameters with defaults
    const query = queryParams || {}
    const page = Math.max(PAGINATION.DEFAULT_PAGE, parseInt(query.page as string) || PAGINATION.DEFAULT_PAGE)
    const limit = Math.min(PAGINATION.MAX_LIMIT, Math.max(1, parseInt(query.limit as string) || PAGINATION.DEFAULT_LIMIT))
    const search = (query.search as string) || undefined
    const species = (query.species as string) || undefined
    const active = (query.active as string) !== 'false' // default true

    const result = await prisma.pet.findMany({
      where: {
        clinicId: user.clinicId,
        ...(user.role === 'PET_OWNER' && { owner: { userId: user.id } }),
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    })

    logger.info('Listed pets', { count: result.length })

    return {
      status: 200,
      body: {
        success: true,
        data: result.map((pet) => ({
          id: pet.id,
          name: pet.name,
          species: pet.species,
          breed: pet.breed,
          gender: pet.gender,
          weight: pet.weight,
          microchipNumber: pet.microchipNumber,
          photoUrl: pet.photoUrl,
          createdAt: pet.createdAt.toISOString(),
        })),
        pagination: {
          page,
          limit,
          total: result.length,
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to list pets'
    logger.error('List pets error:', error)
    return {
      status: 400,
      body: {
        error: 'Failed to list pets',
        message,
      },
    }
  }
}
