/**
 * Appointment Management Service
 * Scheduling, confirmation, check-in, and status management
 */

import { prisma } from '../../lib/prisma'
import { APPOINTMENT_STATUSES, VALID_STATUS_TRANSITIONS, DEFAULT_APPOINTMENT_DURATION, type AppointmentStatus } from '../../constants/appointments'

export const appointmentService = {
  /**
   * Create a new appointment
   */
  async createAppointment(
    userId: string,
    clinicId: string,
    data: {
      petId: string
      scheduledAt: Date
      durationMinutes?: number
      type: string
      reason?: string
      vetId?: string
      notes?: string
    }
  ) {
    // Verify pet exists and belongs to clinic
    const pet = await prisma.pet.findUnique({
      where: { id: data.petId },
      include: { owner: true },
    })

    if (!pet || pet.clinicId !== clinicId) {
      throw new Error('Pet not found')
    }

    // Check vet availability if specified
    if (data.vetId) {
      const vet = await prisma.user.findUnique({
        where: { id: data.vetId },
      })

      if (!vet || vet.role !== 'VET') {
        throw new Error('Vet not found')
      }

      // Check for conflicting appointments
      const conflict = await prisma.appointment.findFirst({
        where: {
          vetId: data.vetId,
          clinicId,
          status: { not: 'cancelled' },
          scheduledAt: {
            gte: new Date(data.scheduledAt.getTime() - 30 * 60 * 1000), // 30 min before
            lte: new Date(data.scheduledAt.getTime() + (data.durationMinutes || DEFAULT_APPOINTMENT_DURATION) * 60 * 1000),
          },
        },
      })

      if (conflict) {
        throw new Error('Vet is not available at this time')
      }
    }

    // Create appointment
    const appointment = await prisma.appointment.create({
      data: {
        petId: data.petId,
        clinicId,
        scheduledAt: data.scheduledAt,
        durationMinutes: data.durationMinutes || DEFAULT_APPOINTMENT_DURATION,
        type: data.type,
        reason: data.reason,
        notes: data.notes,
        vetId: data.vetId,
        status: 'scheduled',
      },
      include: {
        pet: { include: { owner: true } },
        vet: true,
      },
    })

    return appointment
  },

  /**
   * Get single appointment
   */
  async getAppointment(appointmentId: string, clinicId: string) {
    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
      include: {
        pet: { include: { owner: true } },
        vet: true,
        medicalRecords: true,
        invoices: true,
      },
    })

    if (!appointment || appointment.clinicId !== clinicId) {
      throw new Error('Appointment not found')
    }

    return appointment
  },

  /**
   * List appointments with filtering
   */
  async listAppointments(
    userId: string,
    role: string,
    clinicId: string,
    options: {
      page?: number
      limit?: number
      status?: string
      startDate?: Date
      endDate?: Date
      vetId?: string
      petId?: string
    } = {}
  ) {
    const { page = 1, limit = 20, status, startDate, endDate, vetId, petId } = options

    const where: any = {
      clinicId,
    }

    // Apply filters
    if (status) {
      where.status = status
    }

    if (startDate || endDate) {
      where.scheduledAt = {}
      if (startDate) where.scheduledAt.gte = startDate
      if (endDate) where.scheduledAt.lte = endDate
    }

    if (vetId) {
      where.vetId = vetId
    }

    if (petId) {
      where.petId = petId
    }

    // For PET_OWNER, only show their own appointments
    if (role === 'PET_OWNER') {
      const petOwner = await prisma.petOwner.findUnique({
        where: { userId },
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

    return {
      appointments,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }
  },

  /**
   * Update appointment
   */
  async updateAppointment(
    appointmentId: string,
    clinicId: string,
    data: {
      scheduledAt?: Date
      durationMinutes?: number
      type?: string
      reason?: string
      vetId?: string
      notes?: string
      status?: string
    }
  ) {
    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
    })

    if (!appointment || appointment.clinicId !== clinicId) {
      throw new Error('Appointment not found')
    }

    // Validate status transition if changing status
    if (data.status && data.status !== appointment.status) {
      const status = appointment.status as AppointmentStatus
      const validTransitions = VALID_STATUS_TRANSITIONS[status] || []
      if (!validTransitions.includes(data.status as AppointmentStatus)) {
        throw new Error(`Cannot transition from ${appointment.status} to ${data.status}`)
      }
    }

    // Build update data
    const updateData: any = {}
    if (data.scheduledAt) updateData.scheduledAt = data.scheduledAt
    if (data.durationMinutes) updateData.durationMinutes = data.durationMinutes
    if (data.type) updateData.type = data.type
    if (data.reason !== undefined) updateData.reason = data.reason
    if (data.vetId !== undefined) updateData.vetId = data.vetId
    if (data.notes !== undefined) updateData.notes = data.notes
    if (data.status) updateData.status = data.status

    const updated = await prisma.appointment.update({
      where: { id: appointmentId },
      data: updateData,
      include: {
        pet: { include: { owner: true } },
        vet: true,
      },
    })

    return updated
  },

  /**
   * Cancel appointment
   */
  async cancelAppointment(appointmentId: string, clinicId: string, reason?: string) {
    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
    })

    if (!appointment || appointment.clinicId !== clinicId) {
      throw new Error('Appointment not found')
    }

    if (appointment.status === 'cancelled') {
      throw new Error('Appointment is already cancelled')
    }

    if (appointment.status === 'completed') {
      throw new Error('Cannot cancel completed appointment')
    }

    const updated = await prisma.appointment.update({
      where: { id: appointmentId },
      data: {
        status: 'cancelled',
        notes: reason ? `${appointment.notes || ''}\nCancellation reason: ${reason}` : appointment.notes,
      },
      include: {
        pet: { include: { owner: true } },
      },
    })

    return updated
  },

  /**
   * Reschedule appointment
   */
  async rescheduleAppointment(
    appointmentId: string,
    clinicId: string,
    newScheduledAt: Date,
    reason?: string
  ) {
    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
    })

    if (!appointment || appointment.clinicId !== clinicId) {
      throw new Error('Appointment not found')
    }

    if (['completed', 'cancelled', 'no_show'].includes(appointment.status)) {
      throw new Error(`Cannot reschedule ${appointment.status} appointment`)
    }

    // Check vet availability at new time
    if (appointment.vetId) {
      const conflict = await prisma.appointment.findFirst({
        where: {
          id: { not: appointmentId },
          vetId: appointment.vetId,
          clinicId,
          status: { not: 'cancelled' },
          scheduledAt: {
            gte: new Date(newScheduledAt.getTime() - 30 * 60 * 1000),
            lte: new Date(
              newScheduledAt.getTime() + appointment.durationMinutes * 60 * 1000
            ),
          },
        },
      })

      if (conflict) {
        throw new Error('Vet is not available at new time')
      }
    }

    const updated = await prisma.appointment.update({
      where: { id: appointmentId },
      data: {
        scheduledAt: newScheduledAt,
        notes: reason ? `${appointment.notes || ''}\nRescheduled: ${reason}` : appointment.notes,
      },
      include: {
        pet: { include: { owner: true } },
        vet: true,
      },
    })

    return updated
  },

  /**
   * Check in appointment (mark as in_progress)
   */
  async checkInAppointment(appointmentId: string, clinicId: string) {
    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
    })

    if (!appointment || appointment.clinicId !== clinicId) {
      throw new Error('Appointment not found')
    }

    if (appointment.status !== 'confirmed' && appointment.status !== 'scheduled') {
      throw new Error(`Cannot check in ${appointment.status} appointment`)
    }

    const updated = await prisma.appointment.update({
      where: { id: appointmentId },
      data: { status: 'in_progress' },
      include: {
        pet: { include: { owner: true } },
        vet: true,
      },
    })

    return updated
  },

  /**
   * Complete appointment
   */
  async completeAppointment(appointmentId: string, clinicId: string) {
    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
    })

    if (!appointment || appointment.clinicId !== clinicId) {
      throw new Error('Appointment not found')
    }

    if (appointment.status !== 'in_progress') {
      throw new Error(`Cannot complete ${appointment.status} appointment`)
    }

    const updated = await prisma.appointment.update({
      where: { id: appointmentId },
      data: {
        status: 'completed',
        completedAt: new Date(),
      },
      include: {
        pet: { include: { owner: true } },
        vet: true,
      },
    })

    return updated
  },

  /**
   * Mark appointment as no-show
   */
  async markNoShow(appointmentId: string, clinicId: string) {
    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
    })

    if (!appointment || appointment.clinicId !== clinicId) {
      throw new Error('Appointment not found')
    }

    if (appointment.status !== 'confirmed') {
      throw new Error('Only confirmed appointments can be marked as no-show')
    }

    const updated = await prisma.appointment.update({
      where: { id: appointmentId },
      data: { status: 'no_show' },
      include: {
        pet: { include: { owner: true } },
        vet: true,
      },
    })

    return updated
  },

  /**
   * Get appointments requiring reminders
   * Returns appointments scheduled 24h and 1h from now
   */
  async getAppointmentsRequiringReminders() {
    const now = new Date()
    const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000)
    const in1Hour = new Date(now.getTime() + 1 * 60 * 60 * 1000)
    const in1Hour30 = new Date(now.getTime() + 90 * 60 * 1000)

    // Get appointments scheduled for 24 hours from now
    const reminders24h = await prisma.appointment.findMany({
      where: {
        status: { in: ['scheduled', 'confirmed'] },
        scheduledAt: {
          gte: in24Hours,
          lt: new Date(in24Hours.getTime() + 60 * 60 * 1000),
        },
        reminderSentAt: null,
      },
      include: {
        pet: { include: { owner: true } },
      },
    })

    // Get appointments scheduled for 1-1.5 hours from now
    const reminders1h = await prisma.appointment.findMany({
      where: {
        status: { in: ['scheduled', 'confirmed'] },
        scheduledAt: {
          gte: in1Hour,
          lt: in1Hour30,
        },
      },
      include: {
        pet: { include: { owner: true } },
      },
    })

    return [...reminders24h, ...reminders1h]
  },

  /**
   * Mark reminder as sent
   */
  async markReminderSent(appointmentId: string) {
    return await prisma.appointment.update({
      where: { id: appointmentId },
      data: { reminderSentAt: new Date() },
    })
  },
}
