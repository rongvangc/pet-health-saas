/**
 * Vaccination Management Service
 * Track pet vaccinations, due dates, and reminders
 */

import { prisma } from '../../lib/prisma'
import { VACCINE_TYPES } from '../../constants/medical'

const VACCINE_INTERVALS: Record<string, number> = {
  'Rabies': 365,
  'DHPP': 365,
  'Bordetella': 365,
  'Leptospirosis': 365,
  'Parainfluenza': 365,
  'Parvovirus': 365,
  'Distemper': 365,
  'Feline Leukemia': 365,
  'Feline Herpesvirus': 365,
  'Feline Calicivirus': 365,
}

export const vaccinationService = {
  async recordVaccination(
    vetId: string,
    clinicId: string,
    data: {
      petId: string
      vaccineType: string
      batchNumber?: string
      notes?: string
    }
  ) {
    const pet = await prisma.pet.findUnique({ where: { id: data.petId } })
    if (!pet || pet.clinicId !== clinicId) {
      throw new Error('Pet not found')
    }

    const intervalDays = VACCINE_INTERVALS[data.vaccineType] || 365
    const nextDueDate = new Date(Date.now() + intervalDays * 24 * 60 * 60 * 1000)

    const vaccination = await prisma.vaccination.create({
      data: {
        petId: data.petId,
        clinicId,
        vaccineName: data.vaccineType,
        vaccineType: data.vaccineType,
        batchNumber: data.batchNumber,
        notes: data.notes,
        dateAdministered: new Date(),
        nextDueDate,
        administeredBy: vetId,
      },
    })

    return vaccination
  },

  async listVaccinations(clinicId: string, petId: string) {
    const vaccinations = await prisma.vaccination.findMany({
      where: { petId, clinicId },
      include: { administrator: true },
      orderBy: { dateAdministered: 'desc' },
    })

    return vaccinations
  },

  async getDueVaccinations(clinicId: string, daysWindow: number = 30) {
    const now = new Date()
    const windowEnd = new Date(now.getTime() + daysWindow * 24 * 60 * 60 * 1000)

    const vaccinations = await prisma.vaccination.findMany({
      where: {
        clinicId,
        nextDueDate: { lte: windowEnd },
      },
      include: { pet: { include: { owner: true } } },
      orderBy: { nextDueDate: 'asc' },
    })

    return vaccinations
  },

  async updateVaccination(vaccinationId: string, clinicId: string, data: Partial<any>) {
    const vac = await prisma.vaccination.findUnique({ where: { id: vaccinationId } })

    if (!vac || vac.clinicId !== clinicId) {
      throw new Error('Vaccination record not found')
    }

    const updated = await prisma.vaccination.update({
      where: { id: vaccinationId },
      data,
    })

    return updated
  },

  async markReminderSent(vaccinationId: string, clinicId: string) {
    const vac = await prisma.vaccination.findUnique({ where: { id: vaccinationId } })

    if (!vac || vac.clinicId !== clinicId) {
      throw new Error('Vaccination record not found')
    }

    // Note: Prisma schema doesn't have reminderSentAt field, so we just return the vaccination
    return vac
  },

  async cancelVaccination(vaccinationId: string, clinicId: string) {
    const vac = await prisma.vaccination.findUnique({ where: { id: vaccinationId } })

    if (!vac || vac.clinicId !== clinicId) {
      throw new Error('Vaccination record not found')
    }

    // Delete the vaccination record instead of marking as cancelled
    // since schema doesn't have cancelledAt field
    await prisma.vaccination.delete({
      where: { id: vaccinationId },
    })

    return { id: vaccinationId, deleted: true }
  },
}
