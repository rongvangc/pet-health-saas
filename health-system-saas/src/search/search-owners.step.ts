import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import type { Prisma } from '@prisma/client'
import { clerkAuth } from '../middlewares/auth.middleware'
import { prisma } from '../lib/prisma'

export const config = {
  name: 'SearchOwners',
  type: 'api',
  method: 'GET',
  path: '/search/owners',
  middleware: [clerkAuth],
  queryParams: [{ name: 'q', description: 'Search query (owner name/email)' }],
  emits: [],
}

export const handler: Handlers['SearchOwners'] = async (req, { logger }) => {
  const { user, queryParams } = req as AuthenticatedRequest<typeof req.body>
  
  try {
    const query = queryParams || {}
    const searchTerm = (query.q as string) || ''
    const limit = 10

    if (!searchTerm || searchTerm.length < 2) {
      return { status: 400, body: { error: 'Bad Request', message: 'Query must be at least 2 characters' } }
    }

    const whereClause: Prisma.UserWhereInput = {
      role: 'PET_OWNER',
      OR: [
        { firstName: { contains: searchTerm, mode: 'insensitive' } },
        { email: { contains: searchTerm, mode: 'insensitive' } },
      ],
    }

    const owners = await prisma.user.findMany({
      where: whereClause,
      select: { id: true, firstName: true, lastName: true, email: true },
      take: limit,
    })

    logger.info('Searched owners', { query: searchTerm, count: owners.length })

    return { status: 200, body: { success: true, data: { query: searchTerm, results: owners, count: owners.length } } }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error'
    logger.error('Error searching owners', { error: message })
    return { status: 500, body: { error: 'Internal Server Error', message } }
  }
}
