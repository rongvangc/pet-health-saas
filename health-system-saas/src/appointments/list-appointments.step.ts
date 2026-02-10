import { z } from 'zod'
import { prisma } from '../lib/prisma'
import { clerkAuth } from '../middlewares/auth.middleware'
import { PAGINATION } from '../constants/validation'
import type { Prisma } from '@prisma/client'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'

/**
 * List Appointments
 * GET /appointments
 * Returns list of appointments with filtering by date, status, vet, etc
 */
export const config = {
  name: 'ListAppointments',
  type: 'api',
  method: 'GET',
  path: '/appointments',
  middleware: [clerkAuth],
  queryParams: [
    { name: 'page', description: 'Page number (default: 1)' },
    { name: 'limit', description: 'Items per page (default: 20, max: 100)' },
    { name: 'status', description: 'Filter by appointment status' },
    { name: 'startDate', description: 'Filter from date (ISO format)' },
    { name: 'endDate', description: 'Filter to date (ISO format)' },
    { name: 'vetId', description: 'Filter by veterinarian' },
    { name: 'petId', description: 'Filter by pet' },
  ],
  emits: [],
}

export const handler: Handlers['ListAppointments'] = async (req, { logger }) => {
  const { user, queryParams } = req as AuthenticatedRequest
  try {
    // Parse query parameters with defaults
    const query = queryParams || {}
    const page = Math.max(PAGINATION.DEFAULT_PAGE, parseInt(query.page as string) || PAGINATION.DEFAULT_PAGE)
    const limit = Math.min(PAGINATION.MAX_LIMIT, Math.max(1, parseInt(query.limit as string) || PAGINATION.DEFAULT_LIMIT))

    const where: Prisma.AppointmentWhereInput = {
      clinicId: user.clinicId,
    }

    // Apply filters
    const status = (query.status as string) || undefined
    if (status) {
      where.status = status
    }

    const startDate = query.startDate ? new Date(query.startDate as string) : undefined
    const endDate = query.endDate ? new Date(query.endDate as string) : undefined
    if (startDate || endDate) {
      where.scheduledAt = {}
      if (startDate) where.scheduledAt.gte = startDate
      if (endDate) where.scheduledAt.lte = endDate
    }

    const vetId = (query.vetId as string) || undefined
    if (vetId) {
      where.vetId = vetId
    }

    const petId = (query.petId as string) || undefined
    if (petId) {
      where.petId = petId
    }

    // For PET_OWNER, only show their own appointments
    if (user.role === 'PET_OWNER') {
      const petOwner = await prisma.petOwner.findUnique({
        where: { userId: user.id },
      })

      if (petOwner) {
        where.pet = {
          ownerId: petOwner.id,
        }
      }
    }

    const [appointments, total] = await Promise.all([
      prisma.appointment.findMany({
        where,
        include: {
          pet: { include: { owner: true } },
          vet: true,
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { scheduledAt: 'asc' },
      }),
      prisma.appointment.count({ where }),
    ])

    const result = {
      appointments,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }

    logger.info('Listed appointments', { count: result.appointments.length, total: result.total })

    return {
      status: 200,
      body: {
        success: true,
        data: {
          appointments: result.appointments.map((apt) => ({
            id: apt.id,
            petId: apt.petId,
            petName: apt.pet.name,
            ownerName: apt.pet.owner.name,
            ownerPhone: apt.pet.owner.phone,
            scheduledAt: apt.scheduledAt.toISOString(),
            durationMinutes: apt.durationMinutes,
            type: apt.type,
            reason: apt.reason,
            status: apt.status,
            vet: apt.vet ? {
              id: apt.vet.id,
              name: `${apt.vet.firstName} ${apt.vet.lastName}`,
            } : null,
            completedAt: apt.completedAt?.toISOString(),
          })),
          pagination: {
            page: result.page,
            limit: result.limit,
            total: result.total,
            totalPages: result.totalPages,
          },
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    logger.error('List appointments error:', error)
    return {
      status: 400,
      body: {
        error: 'Failed to list appointments',
        message,
      },
    }
  }
}
