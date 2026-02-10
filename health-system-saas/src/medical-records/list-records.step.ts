import { clerkAuth } from '../middlewares/auth.middleware'
import { PAGINATION } from '../constants/validation'
import { prisma } from '../lib/prisma'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'

/**
 * List Medical Records
 * GET /medical-records
 * Returns list of medical records with optional filtering by pet, date range
 */
export const config = {
  name: 'ListMedicalRecords',
  type: 'api',
  method: 'GET',
  path: '/medical-records',
  middleware: [clerkAuth],
  queryParams: [
    { name: 'page', description: `Page number (default: ${PAGINATION.DEFAULT_PAGE})` },
    { name: 'limit', description: `Items per page (default: ${PAGINATION.DEFAULT_LIMIT}, max: ${PAGINATION.MAX_LIMIT})` },
    { name: 'petId', description: 'Filter by pet ID' },
    { name: 'startDate', description: 'Filter from date (ISO format)' },
    { name: 'endDate', description: 'Filter to date (ISO format)' },
    { name: 'diagnosis', description: 'Search by diagnosis' },
  ],
  emits: [],
}

export const handler: Handlers['ListMedicalRecords'] = async (req, { logger }) => {
  const { user, queryParams } = req as AuthenticatedRequest
  try {
    // Parse query parameters
    const query = queryParams || {}
    const page = Math.max(PAGINATION.DEFAULT_PAGE, parseInt(query.page as string) || PAGINATION.DEFAULT_PAGE)
    const limit = Math.min(PAGINATION.MAX_LIMIT, Math.max(1, parseInt(query.limit as string) || PAGINATION.DEFAULT_LIMIT))
    const petId = (query.petId as string) || undefined
    const diagnosis = (query.diagnosis as string) || undefined

    let startDate: Date | undefined
    let endDate: Date | undefined

    if (query.startDate) {
      startDate = new Date(query.startDate as string)
    }
    if (query.endDate) {
      endDate = new Date(query.endDate as string)
    }

    // Get records - with clinic isolation
    const result = await prisma.medicalRecord.findMany({
      where: {
        clinicId: user.clinicId,
        ...(petId && { petId: petId }),
        ...(diagnosis && { diagnosis: { contains: diagnosis, mode: 'insensitive' } }),
        ...(startDate && { createdAt: { gte: startDate } }),
        ...(endDate && { createdAt: { lte: endDate } }),
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    })

    logger.info('Listed medical records', { count: result.length })

    return {
      status: 200,
      body: {
        success: true,
        data: result,
        pagination: {
          page,
          limit,
          total: result.length,
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal Server Error'
    logger.error('Error listing medical records', { error: message })

    return {
      status: 500,
      body: { error: 'Internal Server Error', message },
    }
  }
}
