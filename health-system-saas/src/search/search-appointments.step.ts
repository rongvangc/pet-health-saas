import { clerkAuth } from '../middlewares/auth.middleware'
import { prisma } from '../lib/prisma'
import type { Prisma } from '@prisma/client'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'

export const config = {
  name: 'SearchAppointments',
  type: 'api',
  method: 'GET',
  path: '/search/appointments',
  middleware: [clerkAuth],
  queryParams: [{ name: 'q', description: 'Search query (pet name, owner, vet, or date)' }],
  emits: [],
}

export const handler: Handlers['SearchAppointments'] = async (req, { logger }) => {
  const { user, queryParams } = req as AuthenticatedRequest
  try {
    const query = queryParams || {}
    const searchTerm = (query.q as string) || ''

    if (!searchTerm || searchTerm.length < 2) {
      return { status: 400, body: { error: 'Bad Request', message: 'Query must be at least 2 characters' } }
    }

    const where: Prisma.AppointmentWhereInput = {
      clinicId: user.clinicId,
      OR: [
        { pet: { name: { contains: searchTerm, mode: 'insensitive' } } },
        { pet: { owner: { name: { contains: searchTerm, mode: 'insensitive' } } } },
        { vet: { firstName: { contains: searchTerm, mode: 'insensitive' } } },
      ],
    }

    const appointments = await prisma.appointment.findMany({
      where,
      include: { pet: { include: { owner: true } }, vet: true },
      take: 20,
    })

    logger.info('Searched appointments', { count: appointments.length })

    return {
      status: 200,
      body: {
        success: true,
        data: {
          query: searchTerm,
          results: appointments.map((a) => ({
            id: a.id,
            petName: a.pet.name,
            ownerName: a.pet.owner.name,
            vetName: a.vet ? `${a.vet.firstName} ${a.vet.lastName}` : null,
            scheduledAt: a.scheduledAt.toISOString(),
            status: a.status,
          })),
          count: appointments.length,
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal Server Error'
    logger.error('Error searching appointments', { error: message })
    return { status: 500, body: { error: 'Internal Server Error', message } }
  }
}
