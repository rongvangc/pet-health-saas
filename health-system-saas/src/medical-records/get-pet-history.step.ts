import { clerkAuth } from '../middlewares/auth.middleware'
import { PAGINATION } from '../constants/validation'
import { prisma } from '../lib/prisma'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'

/**
 * Get Pet Medical History
 * GET /pets/:petId/medical-history
 * Retrieve complete medical history timeline for a pet
 */
export const config = {
  name: 'GetPetMedicalHistory',
  type: 'api',
  method: 'GET',
  path: '/pets/:petId/medical-history',
  middleware: [clerkAuth],
  queryParams: [
    { name: 'page', description: 'Page number (default: 1)' },
    { name: 'limit', description: `Items per page (default: ${PAGINATION.DEFAULT_LIMIT}, max: ${PAGINATION.MAX_LIMIT})` },
    { name: 'startDate', description: 'Filter from date (ISO format)' },
    { name: 'endDate', description: 'Filter to date (ISO format)' },
  ],
  emits: [],
}

export const handler: Handlers['GetPetMedicalHistory'] = async (req, { logger }) => {
  const { user, pathParams, queryParams } = req as AuthenticatedRequest
  try {
    const petId = pathParams.petId
    const query = queryParams || {}
    const page = Math.max(PAGINATION.DEFAULT_PAGE, parseInt(query.page as string) || PAGINATION.DEFAULT_PAGE)
    const limit = Math.min(PAGINATION.MAX_LIMIT, Math.max(1, parseInt(query.limit as string) || PAGINATION.DEFAULT_LIMIT))

    let startDate: Date | undefined
    let endDate: Date | undefined

    if (query.startDate) {
      startDate = new Date(query.startDate as string)
    }
    if (query.endDate) {
      endDate = new Date(query.endDate as string)
    }

    // Get pet medical history
    const history = await prisma.medicalRecord.findMany({
      where: {
        petId: petId,
        clinicId: user.clinicId,
        ...(startDate && { createdAt: { gte: startDate } }),
        ...(endDate && { createdAt: { lte: endDate } }),
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    })

    // Permission check - PET_OWNER can only see their own pet history
    if (user.role === 'PET_OWNER') {
      const pet = await prisma.pet.findUnique({ where: { id: petId } })
      if (!pet || pet.ownerId !== user.id) {
        return {
          status: 403,
          body: {
            error: 'Forbidden',
            message: 'You can only view medical history for your own pets',
          },
        }
      }
    }

    logger.info('Retrieved pet medical history', { petId, recordCount: history.length })

    return {
      status: 200,
      body: {
        success: true,
        data: history,
        pagination: {
          page,
          limit,
          total: history.length,
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal Server Error'
    logger.error('Error retrieving medical history', { error: message })

    if (message.includes('not found')) {
      return {
        status: 404,
        body: { error: 'Not Found', message: 'Pet or medical history not found' },
      }
    }

    return {
      status: 500,
      body: { error: 'Internal Server Error', message },
    }
  }
}
