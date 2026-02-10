/**
 * Pet Management Service
 * CRUD operations for pets with clinic isolation and ownership validation
 */

import { prisma } from '../../lib/prisma'

export const petService = {
  /**
   * Create a new pet
   * Only PET_OWNER can create their own pets, or STAFF can create on behalf
   */
  async createPet(
    userId: string,
    clinicId: string | null,
    data: {
      name: string
      species: string
      breed?: string
      dateOfBirth?: Date
      gender?: string
      weight?: number
      color?: string
      microchipNumber?: string
      allergies?: string
      specialConditions?: string
      photoUrl?: string
    }
  ) {
    // Get or create PetOwner record
    let petOwner = await prisma.petOwner.findUnique({
      where: { userId },
    })

    if (!petOwner) {
      // Create PetOwner if doesn't exist
      const user = await prisma.user.findUnique({
        where: { clerkId: userId },
      })

      if (!user) {
        throw new Error('User not found')
      }

      petOwner = await prisma.petOwner.create({
        data: {
          userId,
          clinicId,
          name: user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : user.email,
          phone: '',
          email: user.email,
        },
      })
    }

    // Create pet
    const pet = await prisma.pet.create({
      data: {
        ownerId: petOwner.id,
        clinicId,
        name: data.name,
        species: data.species,
        breed: data.breed,
        dateOfBirth: data.dateOfBirth,
        gender: data.gender,
        weight: data.weight,
        color: data.color,
        microchipNumber: data.microchipNumber,
        allergies: data.allergies,
        specialConditions: data.specialConditions,
        photoUrl: data.photoUrl,
      },
      include: {
        owner: true,
      },
    })

    return pet
  },

  /**
   * Get single pet by ID
   * Respects clinic isolation
   */
  async getPet(petId: string, clinicId?: string) {
    const where: any = { id: petId }
    if (clinicId) {
      where.clinicId = clinicId
    }

    const pet = await prisma.pet.findUnique({
      where,
      include: {
        owner: true,
        appointments: {
          orderBy: { scheduledAt: 'desc' },
          take: 5,
        },
        medicalRecords: {
          orderBy: { visitDate: 'desc' },
          take: 5,
        },
        vaccinations: {
          orderBy: { dateAdministered: 'desc' },
          take: 10,
        },
      },
    })

    if (!pet) {
      throw new Error('Pet not found')
    }

    return pet
  },

  /**
   * List pets with filters
   * For PET_OWNER: show their own pets
   * For STAFF: show all pets in clinic
   */
  async listPets(
    userId: string,
    role: string,
    clinicId: string,
    options: {
      page?: number
      limit?: number
      search?: string
      species?: string
      active?: boolean
    } = {}
  ) {
    const { page = 1, limit = 20, search, species, active = true } = options

    const where: any = {
      clinicId,
      active,
    }

    // PET_OWNER sees only their own pets
    if (role === 'PET_OWNER') {
      const petOwner = await prisma.petOwner.findUnique({
        where: { userId },
      })

      if (!petOwner) {
        return { pets: [], total: 0 }
      }

      where.ownerId = petOwner.id
    }

    // Apply search filter
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { microchipNumber: { contains: search, mode: 'insensitive' } },
        { owner: { name: { contains: search, mode: 'insensitive' } } },
      ]
    }

    // Apply species filter
    if (species) {
      where.species = species
    }

    const [pets, total] = await Promise.all([
      prisma.pet.findMany({
        where,
        include: {
          owner: true,
          appointments: {
            where: { status: 'confirmed' },
            orderBy: { scheduledAt: 'asc' },
            take: 1,
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.pet.count({ where }),
    ])

    return {
      pets,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }
  },

  /**
   * Update pet information
   */
  async updatePet(
    petId: string,
    clinicId: string,
    data: {
      name?: string
      species?: string
      breed?: string
      dateOfBirth?: Date
      gender?: string
      weight?: number
      color?: string
      microchipNumber?: string
      allergies?: string
      specialConditions?: string
      photoUrl?: string
      active?: boolean
    }
  ) {
    // Verify pet belongs to clinic
    const pet = await prisma.pet.findUnique({
      where: { id: petId },
    })

    if (!pet || pet.clinicId !== clinicId) {
      throw new Error('Pet not found or does not belong to this clinic')
    }

    // Build update data (only include provided fields)
    const updateData: any = {}
    if (data.name !== undefined) updateData.name = data.name
    if (data.species !== undefined) updateData.species = data.species
    if (data.breed !== undefined) updateData.breed = data.breed
    if (data.dateOfBirth !== undefined) updateData.dateOfBirth = data.dateOfBirth
    if (data.gender !== undefined) updateData.gender = data.gender
    if (data.weight !== undefined) updateData.weight = data.weight
    if (data.color !== undefined) updateData.color = data.color
    if (data.microchipNumber !== undefined) updateData.microchipNumber = data.microchipNumber
    if (data.allergies !== undefined) updateData.allergies = data.allergies
    if (data.specialConditions !== undefined) updateData.specialConditions = data.specialConditions
    if (data.photoUrl !== undefined) updateData.photoUrl = data.photoUrl
    if (data.active !== undefined) updateData.active = data.active

    const updated = await prisma.pet.update({
      where: { id: petId },
      data: updateData,
      include: { owner: true },
    })

    return updated
  },

  /**
   * Delete pet (soft delete by setting active=false)
   */
  async deletePet(petId: string, clinicId: string) {
    // Verify pet belongs to clinic
    const pet = await prisma.pet.findUnique({
      where: { id: petId },
    })

    if (!pet || pet.clinicId !== clinicId) {
      throw new Error('Pet not found or does not belong to this clinic')
    }

    // Soft delete
    return await prisma.pet.update({
      where: { id: petId },
      data: { active: false },
    })
  },

  /**
   * Get complete medical history for a pet
   */
  async getPetMedicalHistory(petId: string, clinicId: string) {
    const pet = await prisma.pet.findUnique({
      where: { id: petId },
    })

    if (!pet || pet.clinicId !== clinicId) {
      throw new Error('Pet not found')
    }

    // Get all related medical data
    const [appointments, medicalRecords, prescriptions, vaccinations, labResults] =
      await Promise.all([
        prisma.appointment.findMany({
          where: { petId },
          orderBy: { scheduledAt: 'desc' },
          include: { vet: true },
        }),
        prisma.medicalRecord.findMany({
          where: { petId },
          orderBy: { visitDate: 'desc' },
          include: { vet: true },
        }),
        prisma.prescription.findMany({
          where: { medicalRecord: { petId } },
          orderBy: { createdAt: 'desc' },
          include: { medicalRecord: true },
        }),
        prisma.vaccination.findMany({
          where: { petId },
          orderBy: { dateAdministered: 'desc' },
        }),
        prisma.labResult.findMany({
          where: { medicalRecord: { petId } },
          orderBy: { createdAt: 'desc' },
        }),
      ])

    return {
      pet,
      appointments,
      medicalRecords,
      prescriptions,
      vaccinations,
      labResults,
      timeline: createTimeline(appointments, medicalRecords, vaccinations),
    }
  },
}

/**
 * Helper: Create unified timeline from multiple sources
 */
function createTimeline(
  appointments: any[],
  medicalRecords: any[],
  vaccinations: any[]
) {
  const events: any[] = []

  appointments.forEach((apt) => {
    events.push({
      date: apt.scheduledAt,
      type: 'appointment',
      status: apt.status,
      data: apt,
    })
  })

  medicalRecords.forEach((record) => {
    events.push({
      date: record.visitDate,
      type: 'medical_record',
      diagnosis: record.diagnosis,
      data: record,
    })
  })

  vaccinations.forEach((vac) => {
    events.push({
      date: vac.administeredAt,
      type: 'vaccination',
      vaccine: vac.vaccine,
      data: vac,
    })
  })

  return events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}
