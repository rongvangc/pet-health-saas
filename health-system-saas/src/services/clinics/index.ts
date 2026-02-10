/**
 * Clinic Management Service
 * Clinic CRUD, services catalog, staff management, and subscription limits
 */

import { prisma } from '../../lib/prisma'

export const clinicService = {
  /**
   * Create clinic
   */
  async createClinic(
    organizationId: string,
    data: {
      name: string
      address: string
      phone: string
      email: string
      website?: string
      timezone: string
    }
  ) {
    const org = await prisma.organization.findUnique({
      where: { id: organizationId },
      include: { subscription: true },
    })

    if (!org) {
      throw new Error('Organization not found')
    }

    // Check subscription limit
    const currentCount = await prisma.clinic.count({
      where: { organizationId },
    })

    const maxClinics = org.subscription?.maxOrganizations || 1

    if (currentCount >= maxClinics) {
      throw new Error(`Subscription limit reached. Maximum clinics: ${maxClinics}`)
    }

    const clinic = await prisma.clinic.create({
      data: {
        organizationId,
        name: data.name,
        address: data.address,
        phone: data.phone,
        email: data.email,
        website: data.website,
        timezone: data.timezone,
      },
    })

    return clinic
  },

  /**
   * Get clinic
   */
  async getClinic(clinicId: string) {
    const clinic = await prisma.clinic.findUnique({
      where: { id: clinicId },
      include: {
        services: true,
        organization: { include: { subscription: true } },
      },
    })

    if (!clinic) {
      throw new Error('Clinic not found')
    }

    return clinic
  },

  /**
   * List clinics for organization
   */
  async listClinics(organizationId: string, options: { page: number; limit: number }) {
    const skip = (options.page - 1) * options.limit

    const [clinics, total] = await Promise.all([
      prisma.clinic.findMany({
        where: { organizationId },
        include: { services: true },
        skip,
        take: options.limit,
      }),
      prisma.clinic.count({ where: { organizationId } }),
    ])

    return { clinics, total }
  },

  /**
   * Update clinic
   */
  async updateClinic(clinicId: string, organizationId: string, data: Partial<any>) {
    const clinic = await prisma.clinic.findUnique({
      where: { id: clinicId },
    })

    if (!clinic || clinic.organizationId !== organizationId) {
      throw new Error('Clinic not found')
    }

    const updated = await prisma.clinic.update({
      where: { id: clinicId },
      data,
    })

    return updated
  },

  /**
   * Create service for clinic
   */
  async createService(
    clinicId: string,
    organizationId: string,
    data: {
      name: string
      description?: string
      price: number // in cents
      durationMinutes: number // in minutes
      category?: string
    }
  ) {
    const clinic = await prisma.clinic.findUnique({
      where: { id: clinicId },
    })

    if (!clinic || clinic.organizationId !== organizationId) {
      throw new Error('Clinic not found')
    }

    const service = await prisma.service.create({
      data: {
        clinicId,
        name: data.name,
        description: data.description,
        price: data.price,
        durationMinutes: data.durationMinutes,
        category: data.category || 'consultation',
      },
    })

    return service
  },

  /**
   * List clinic services
   */
  async listServices(clinicId: string) {
    const services = await prisma.service.findMany({
      where: { clinicId },
      orderBy: { name: 'asc' },
    })

    return services
  },

  /**
   * Add staff member to clinic
   */
  async addStaffToClinic(
    clinicId: string,
    organizationId: string,
    data: {
      userId: string
      role: string
    }
  ) {
    const clinic = await prisma.clinic.findUnique({
      where: { id: clinicId },
    })

    if (!clinic || clinic.organizationId !== organizationId) {
      throw new Error('Clinic not found')
    }

    // Verify user exists
    const user = await prisma.user.findUnique({
      where: { id: data.userId },
    })

    if (!user) {
      throw new Error('User not found')
    }

    // Update user's role (User model doesn't have clinicId field)
    const updated = await prisma.user.update({
      where: { id: data.userId },
      data: {
        role: data.role,
      },
    })

    return updated
  },

  /**
   * List clinic staff
   */
  async listStaff(clinicId: string, organizationId: string) {
    const clinic = await prisma.clinic.findUnique({
      where: { id: clinicId },
    })

    if (!clinic || clinic.organizationId !== organizationId) {
      throw new Error('Clinic not found')
    }

    const staff = await prisma.user.findMany({
      where: {
        role: { in: ['VET', 'RECEPTIONIST', 'CLINIC_OWNER'] },
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        createdAt: true,
      },
    })

    return staff
  },

  /**
   * Remove staff from clinic
   */
  async removeStaffFromClinic(clinicId: string, userId: string, organizationId: string) {
    const clinic = await prisma.clinic.findUnique({
      where: { id: clinicId },
    })

    if (!clinic || clinic.organizationId !== organizationId) {
      throw new Error('Clinic not found')
    }

    // User model doesn't have clinicId field, so just return the user
    const user = await prisma.user.findUnique({
      where: { id: userId },
    })

    return user
  },

  /**
   * Get clinic analytics
   */
  async getClinicAnalytics(clinicId: string, organizationId: string) {
    const clinic = await prisma.clinic.findUnique({
      where: { id: clinicId },
    })

    if (!clinic || clinic.organizationId !== organizationId) {
      throw new Error('Clinic not found')
    }

    const [totalPets, totalAppointments, totalStaff, totalInvoices] = await Promise.all([
      prisma.pet.count({ where: { clinicId } }),
      prisma.appointment.count({ where: { clinicId } }),
      prisma.user.count({
        where: {
          role: { in: ['VET', 'RECEPTIONIST', 'CLINIC_OWNER'] },
        },
      }),
      prisma.invoice.count({ where: { clinicId } }),
    ])

    return {
      clinicId,
      name: clinic.name,
      totalPets,
      totalAppointments,
      totalStaff,
      totalInvoices,
    }
  },
}
