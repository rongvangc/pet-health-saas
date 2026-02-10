/**
 * Validation Utilities
 */
import { z } from 'zod'

/**
 * Validate microchip number format
 * Typically 10-15 digits or alphanumeric
 */
export const microchipNumberSchema = z.string().regex(/^[A-Z0-9]{10,15}$/, {
  message: 'Invalid microchip number format (10-15 alphanumeric characters)',
})

/**
 * Validate phone number (basic international format)
 */
export const phoneNumberSchema = z.string().regex(/^\+?[1-9]\d{1,14}$/, {
  message: 'Invalid phone number format',
})

/**
 * Validate price (positive decimal with 2 decimals)
 */
export const priceSchema = z.number().positive().multipleOf(0.01, {
  message: 'Price must be a positive number with max 2 decimal places',
})

/**
 * Validate clinic timezone
 */
export const timezoneSchema = z.enum([
  'Asia/Ho_Chi_Minh',
  'Asia/Bangkok',
  'Asia/Singapore',
  'Asia/Manila',
  'Asia/Jakarta',
  'Asia/Yangon',
  'UTC',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Paris',
])

/**
 * Validate currency code
 */
export const currencySchema = z.enum([
  'USD',
  'EUR',
  'VND',
  'THB',
  'SGD',
  'PHP',
  'IDR',
  'MYR',
  'GBP',
  'JPY',
])

/**
 * Validate pet species
 */
export const petSpeciesSchema = z.enum([
  'dog',
  'cat',
  'bird',
  'rabbit',
  'hamster',
  'guinea_pig',
  'turtle',
  'fish',
  'snake',
  'reptile',
  'other',
])

/**
 * Validate pet gender
 */
export const petGenderSchema = z.enum(['male', 'female', 'unknown'])

/**
 * Validate date of birth (must be in past)
 */
export const dateOfBirthSchema = z.coerce
  .date()
  .max(new Date(), { message: 'Date of birth must be in the past' })

/**
 * Validate appointment duration (15-480 minutes, 15min to 8 hours)
 */
export const appointmentDurationSchema = z.number().int().min(15).max(480)

/**
 * Validate appointment datetime (must be in future, at least 1 hour from now)
 */
export const appointmentDateTimeSchema = z.string().datetime().refine(
  (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000)
    return date > oneHourLater
  },
  { message: 'Appointment must be scheduled at least 1 hour in advance' }
)

/**
 * Validate invoice amount (positive, max 2 decimals)
 */
export const invoiceAmountSchema = z.number().positive().multipleOf(0.01)

/**
 * Validate clinic logo URL
 */
export const logoUrlSchema = z.string().url().optional()

/**
 * Validate clinic address
 */
export const clinicAddressSchema = z.object({
  address: z.string().min(5).max(255),
  city: z.string().min(2).max(100),
  state: z.string().min(2).max(100).optional(),
  zipCode: z.string().min(2).max(20).optional(),
  country: z.string().length(2), // ISO country code
})

/**
 * Validate pet allergy list
 */
export const allergyListSchema = z.string().optional().or(
  z.array(z.string()).transform((arr) => arr.join(', '))
)

/**
 * Validate medical record fields
 */
export const medicalRecordSchema = z.object({
  chiefComplaint: z.string().min(5).max(500),
  symptoms: z.string().min(5).max(1000).optional(),
  diagnosis: z.string().min(5).max(1000),
  treatmentPlan: z.string().min(5).max(2000),
  notes: z.string().max(2000).optional(),
})

/**
 * Validate prescription fields
 */
export const prescriptionSchema = z.object({
  medication: z.string().min(2).max(100),
  dosage: z.string().min(2).max(100), // e.g., "500mg", "10ml"
  frequency: z.string().min(5).max(100), // e.g., "Twice daily", "Every 8 hours"
  duration: z.string().min(2).max(100), // e.g., "7 days", "2 weeks"
  instructions: z.string().max(500).optional(),
})

/**
 * Helper: Check if string is valid UUID
 */
export function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
  return uuidRegex.test(uuid)
}

/**
 * Helper: Generate invoice number
 * Format: INV-YYYY-NNNN
 */
export function generateInvoiceNumber(sequenceNumber: number): string {
  const year = new Date().getFullYear()
  const paddedNumber = String(sequenceNumber).padStart(4, '0')
  return `INV-${year}-${paddedNumber}`
}

/**
 * Helper: Validate and format amount (convert to cents for storage)
 */
export function formatAmountToCents(amount: number): number {
  return Math.round(amount * 100)
}

/**
 * Helper: Convert cents to amount
 */
export function formatCentsToAmount(cents: number): number {
  return Math.round((cents / 100) * 100) / 100
}
