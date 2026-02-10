import { z } from 'zod'
import type { Handlers } from 'motia'
import type { AuthenticatedRequest } from '../types/auth'
import { clerkAuth } from '../middlewares/auth.middleware'
import { USER_ROLES } from '../constants/roles'
import { STRING_LENGTHS } from '../constants/validation'
import { prisma } from '../lib/prisma'
import { emitEvent } from '../utils/emit'

export const config = {
  name: 'RecordVaccination',
  type: 'api',
  method: 'POST',
  path: '/vaccinations',
  middleware: [clerkAuth],
  bodySchema: z.object({
    petId: z.string(),
    vaccineType: z.string().min(STRING_LENGTHS.MIN_NAME),
    batchNumber: z.string().optional(),
    notes: z.string().optional(),
  }),
  emits: ['vaccination.recorded'],
}

export const handler: Handlers['RecordVaccination'] = async (req, { emit, logger }) => {
  const { user, body } = req as AuthenticatedRequest<typeof req.body>
  
  try {
    if (user.role !== USER_ROLES.VET) {
      return { status: 403, body: { error: 'Forbidden' } }
    }

    const vac = await prisma.vaccination.create({
      data: {
        petId: body.petId,
        vaccineType: body.vaccineType,
        batchNumber: body.batchNumber,
        notes: body.notes,
        vaccineName: body.vaccineType,
        dateAdministered: new Date(),
        administeredBy: user.id,
        clinicId: user.clinicId!,
      },
    })

    await emitEvent(emit, {
      topic: 'vaccination.recorded',
      data: {
        vaccinationId: vac.id,
        petId: vac.petId,
        type: vac.vaccineType,
        timestamp: new Date().toISOString(),
      },
    })

    logger.info('Vaccination recorded', { vaccinationId: vac.id })

    return {
      status: 201,
      body: {
        success: true,
        data: {
          id: vac.id,
          petId: vac.petId,
          vaccineType: vac.vaccineType,
          dateAdministered: vac.dateAdministered.toISOString(),
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error'
    logger.error('Error recording vaccination', { error: message })
    return { status: 500, body: { error: 'Internal Server Error', message } }
  }
}
