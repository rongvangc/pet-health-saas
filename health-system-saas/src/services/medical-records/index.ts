/**
 * Medical Records Service
 * Complete medical record management with prescriptions, lab results, and files
 */

import { prisma } from '../../lib/prisma'

export const medicalRecordService = {
  /**
   * Create medical record (VET only)
   */
  async createMedicalRecord(
    vetId: string,
    clinicId: string,
    data: {
      petId: string
      appointmentId?: string
      chiefComplaint: string
      symptoms?: string
      diagnosis: string
      treatmentPlan: string
      notes?: string
    }
  ) {
    // Verify vet
    const vet = await prisma.user.findUnique({
      where: { id: vetId },
    })

    if (!vet || vet.role !== 'VET') {
      throw new Error('Only veterinarians can create medical records')
    }

    // Verify pet
    const pet = await prisma.pet.findUnique({
      where: { id: data.petId },
    })

    if (!pet || pet.clinicId !== clinicId) {
      throw new Error('Pet not found')
    }

    // Create record
    const record = await prisma.medicalRecord.create({
      data: {
        petId: data.petId,
        appointmentId: data.appointmentId,
        vetId,
        clinicId,
        chiefComplaint: data.chiefComplaint,
        symptoms: data.symptoms,
        diagnosis: data.diagnosis,
        treatmentPlan: data.treatmentPlan,
        notes: data.notes,
        visitDate: new Date(),
      },
      include: {
        pet: true,
        vet: true,
        appointment: true,
      },
    })

    return record
  },

  /**
   * Get medical record
   */
  async getMedicalRecord(recordId: string, clinicId: string) {
    const record = await prisma.medicalRecord.findUnique({
      where: { id: recordId },
      include: {
        pet: { include: { owner: true } },
        vet: true,
        appointment: true,
        prescriptions: {
          orderBy: { createdAt: 'desc' },
        },
        labResults: {
          orderBy: { createdAt: 'desc' },
        },
        medicalFiles: {
          orderBy: { uploadedAt: 'desc' },
        },
      },
    })

    if (!record || record.clinicId !== clinicId) {
      throw new Error('Medical record not found')
    }

    return record
  },

  /**
   * List medical records
   */
  async listMedicalRecords(
    clinicId: string,
    options: {
      page?: number
      limit?: number
      petId?: string
      startDate?: Date
      endDate?: Date
    } = {}
  ) {
    const { page = 1, limit = 20, petId, startDate, endDate } = options

    const where: any = { clinicId }

    if (petId) {
      where.petId = petId
    }

    if (startDate || endDate) {
      where.visitDate = {}
      if (startDate) where.visitDate.gte = startDate
      if (endDate) where.visitDate.lte = endDate
    }

    const [records, total] = await Promise.all([
      prisma.medicalRecord.findMany({
        where,
        include: {
          pet: true,
          vet: true,
          prescriptions: { take: 1 },
          labResults: { take: 1 },
          medicalFiles: { take: 1 },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { visitDate: 'desc' },
      }),
      prisma.medicalRecord.count({ where }),
    ])

    return {
      records,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }
  },

  /**
   * Update medical record
   */
  async updateMedicalRecord(
    recordId: string,
    clinicId: string,
    data: {
      diagnosis?: string
      treatmentPlan?: string
      notes?: string
    }
  ) {
    const record = await prisma.medicalRecord.findUnique({
      where: { id: recordId },
    })

    if (!record || record.clinicId !== clinicId) {
      throw new Error('Medical record not found')
    }

    const updateData: any = {}
    if (data.diagnosis) updateData.diagnosis = data.diagnosis
    if (data.treatmentPlan) updateData.treatmentPlan = data.treatmentPlan
    if (data.notes !== undefined) updateData.notes = data.notes

    const updated = await prisma.medicalRecord.update({
      where: { id: recordId },
      data: updateData,
      include: {
        pet: true,
        vet: true,
        prescriptions: true,
      },
    })

    return updated
  },

  /**
   * Add prescription to medical record
   */
  async addPrescription(
    recordId: string,
    clinicId: string | undefined,
    data: {
      medication: string
      dosage: string
      frequency: string
      duration: string
      instructions?: string
    }
  ) {
    // Verify record exists
    const record = await prisma.medicalRecord.findUnique({
      where: { id: recordId },
      include: { pet: true },
    })

    if (!record || (clinicId && record.clinicId !== clinicId)) {
      throw new Error('Medical record not found')
    }

    const prescription = await prisma.prescription.create({
      data: {
        medicalRecordId: recordId,
        petId: record.petId,
        prescribedBy: record.vetId,
        medicationName: data.medication,
        dosage: data.dosage,
        frequency: data.frequency,
        durationDays: parseInt(data.duration) || undefined,
        instructions: data.instructions,
      },
    })

    return prescription
  },

  /**
   * Get prescriptions for record
   */
  async getPrescriptions(recordId: string, clinicId: string) {
    const record = await prisma.medicalRecord.findUnique({
      where: { id: recordId },
    })

    if (!record || record.clinicId !== clinicId) {
      throw new Error('Medical record not found')
    }

    return await prisma.prescription.findMany({
      where: { medicalRecordId: recordId },
      orderBy: { createdAt: 'desc' },
    })
  },

  /**
   * Add lab result to medical record
   */
  async addLabResult(
    recordId: string,
    clinicId: string,
    data: {
      testType: string
      findings: string
    }
  ) {
    const record = await prisma.medicalRecord.findUnique({
      where: { id: recordId },
    })

    if (!record || record.clinicId !== clinicId) {
      throw new Error('Medical record not found')
    }

    const result = await prisma.labResult.create({
      data: {
        medicalRecordId: recordId,
        petId: record.petId,
        uploadedBy: record.vetId,
        testName: data.testType,
        testType: data.testType,
        results: data.findings,
        testDate: new Date(),
      },
    })

    return result
  },

  /**
   * Get lab results for record
   */
  async getLabResults(recordId: string, clinicId: string) {
    const record = await prisma.medicalRecord.findUnique({
      where: { id: recordId },
    })

    if (!record || record.clinicId !== clinicId) {
      throw new Error('Medical record not found')
    }

    return await prisma.labResult.findMany({
      where: { medicalRecordId: recordId },
      include: { uploader: true },
      orderBy: { createdAt: 'desc' },
    })
  },

  /**
   * Add medical file to record
   */
  async addMedicalFile(
    recordId: string,
    clinicId: string,
    uploaderId: string,
    data: {
      fileName: string
      fileUrl: string
      fileType: string // pdf, image, etc
      fileSize: number
    }
  ) {
    const record = await prisma.medicalRecord.findUnique({
      where: { id: recordId },
    })

    if (!record || record.clinicId !== clinicId) {
      throw new Error('Medical record not found')
    }

    const file = await prisma.medicalFile.create({
      data: {
        medicalRecordId: recordId,
        petId: record.petId,
        uploadedBy: uploaderId,
        fileName: data.fileName,
        fileUrl: data.fileUrl,
        fileType: data.fileType,
        fileSize: data.fileSize,
      },
    })

    return file
  },

  /**
   * Get pet medical history (all records)
   */
  async getPetMedicalHistory(petId: string, clinicId: string) {
    const records = await prisma.medicalRecord.findMany({
      where: { petId, clinicId },
      include: {
        pet: true,
        vet: true,
        prescriptions: true,
        labResults: true,
        medicalFiles: true,
      },
      orderBy: { visitDate: 'desc' },
    })

    if (!records.length) {
      // Check if pet exists
      const pet = await prisma.pet.findUnique({
        where: { id: petId },
      })
      if (!pet || pet.clinicId !== clinicId) {
        throw new Error('Pet not found')
      }
    }

    return records
  },
}
