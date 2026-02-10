import { clerkAuth } from '../middlewares/auth.middleware'
import { prisma } from '../lib/prisma'
import { PAGINATION } from '../constants/validation'
import type { Prisma } from '@prisma/client'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'

export const config = {
  name: 'SearchPets',
  type: 'api',
  method: 'GET',
  path: '/search/pets',
  middleware: [clerkAuth],
  queryParams: [
    { name: 'q', description: 'Search query (pet name)' },
    { name: 'limit', description: `Results limit (default: 10, max: ${PAGINATION.MAX_LIMIT})` },
  ],
  emits: [],
}

export const handler: Handlers['SearchPets'] = async (req, { logger }) => {
  const { user, queryParams } = req as AuthenticatedRequest
  try {
    const query = queryParams || {}
    const searchTerm = (query.q as string) || ''
    const limit = Math.min(PAGINATION.MAX_LIMIT, Math.max(1, parseInt(query.limit as string) || 10))

    if (!searchTerm || searchTerm.length < 2) {
      return { status: 400, body: { error: 'Bad Request', message: 'Query must be at least 2 characters' } }
    }

    const where: Prisma.PetWhereInput = {
      clinicId: user.clinicId,
      name: { contains: searchTerm, mode: 'insensitive' },
    }

    if (user.role === 'PET_OWNER') {
      where.owner = { userId: user.id }
    }

    const pets = await prisma.pet.findMany({
      where,
      select: { id: true, name: true, species: true, breed: true, dateOfBirth: true },
      take: limit,
    })

    logger.info('Searched pets', { query: searchTerm, resultCount: pets.length })

    return {
      status: 200,
      body: {
        success: true,
        data: {
          query: searchTerm,
          results: pets,
          count: pets.length,
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal Server Error'
    logger.error('Error searching pets', { error: message })
    return { status: 500, body: { error: 'Internal Server Error', message } }
  }
}
