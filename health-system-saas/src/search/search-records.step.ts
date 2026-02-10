import { clerkAuth } from '../middlewares/auth.middleware'
import { prisma } from '../lib/prisma'
import type { Prisma } from '@prisma/client'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'

export const config = {
  name: 'SearchMedicalRecords',
  type: 'api',
  method: 'GET',
  path: '/search/records',
  middleware: [clerkAuth],
  queryParams: [{ name: 'q', description: 'Search query (diagnosis, pet name, or owner)' }],
  emits: [],
}

export const handler: Handlers['SearchMedicalRecords'] = async (req, { logger }) => {
  const { user, queryParams } = req as AuthenticatedRequest
  try {
    const query = queryParams || {}
    const searchTerm = (query.q as string) || ''

    if (!searchTerm || searchTerm.length < 2) {
      return { status: 400, body: { error: 'Bad Request', message: 'Query must be at least 2 characters' } }
    }

    const where: Prisma.MedicalRecordWhereInput = {
      clinicId: user.clinicId,
      OR: [
        { diagnosis: { contains: searchTerm, mode: 'insensitive' } },
        { pet: { name: { contains: searchTerm, mode: 'insensitive' } } },
        { pet: { owner: { name: { contains: searchTerm, mode: 'insensitive' } } } },
      ],
    }

    if (user.role === 'PET_OWNER') {
      where.pet = { ownerId: user.id }
    }

    const records = await prisma.medicalRecord.findMany({
      where,
      include: { pet: true, vet: true },
      take: 20,
    })

    logger.info('Searched records', { count: records.length })

    return {
      status: 200,
      body: {
        success: true,
        data: {
          query: searchTerm,
          results: records.map((r) => ({
            id: r.id,
            petName: r.pet.name,
            diagnosis: r.diagnosis,
            vetName: `${r.vet.firstName} ${r.vet.lastName}`,
            visitDate: r.visitDate.toISOString(),
          })),
          count: records.length,
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal Server Error'
    logger.error('Error searching records', { error: message })
    return { status: 500, body: { error: 'Internal Server Error', message } }
  }
}
