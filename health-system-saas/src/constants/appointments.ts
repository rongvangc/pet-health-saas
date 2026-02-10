/**
 * Appointment System Constants
 */

export const APPOINTMENT_TYPES = {
  CHECKUP: 'checkup',
  VACCINATION: 'vaccination',
  SURGERY: 'surgery',
  EMERGENCY: 'emergency',
  FOLLOW_UP: 'follow_up',
  GROOMING: 'grooming',
  DENTAL: 'dental',
} as const

export type AppointmentType = (typeof APPOINTMENT_TYPES)[keyof typeof APPOINTMENT_TYPES]

export const APPOINTMENT_STATUSES = {
  PENDING: 'pending',
  SCHEDULED: 'scheduled',
  CONFIRMED: 'confirmed',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  NO_SHOW: 'no_show',
} as const

export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[keyof typeof APPOINTMENT_STATUSES]

/**
 * Appointment Status Workflow
 * 
 * Typical flow:
 * PENDING → CONFIRMED → IN_PROGRESS → COMPLETED
 * 
 * Alternative paths:
 * PENDING → CANCELLED (by user or vet)
 * CONFIRMED → NO_SHOW (vet marks at check-in time)
 * IN_PROGRESS → CANCELLED (emergency cancellation)
 */
export const VALID_STATUS_TRANSITIONS: Record<AppointmentStatus, AppointmentStatus[]> = {
  [APPOINTMENT_STATUSES.PENDING]: [
    APPOINTMENT_STATUSES.CONFIRMED,
    APPOINTMENT_STATUSES.CANCELLED,
  ],
  [APPOINTMENT_STATUSES.SCHEDULED]: [
    APPOINTMENT_STATUSES.CONFIRMED,
    APPOINTMENT_STATUSES.CANCELLED,
  ],
  [APPOINTMENT_STATUSES.CONFIRMED]: [
    APPOINTMENT_STATUSES.IN_PROGRESS,
    APPOINTMENT_STATUSES.CANCELLED,
    APPOINTMENT_STATUSES.NO_SHOW,
  ],
  [APPOINTMENT_STATUSES.IN_PROGRESS]: [
    APPOINTMENT_STATUSES.COMPLETED,
    APPOINTMENT_STATUSES.CANCELLED,
  ],
  [APPOINTMENT_STATUSES.COMPLETED]: [],
  [APPOINTMENT_STATUSES.CANCELLED]: [],
  [APPOINTMENT_STATUSES.NO_SHOW]: [],
}

/**
 * Reminder timing (hours before appointment)
 */
export const APPOINTMENT_REMINDER_TIMES = {
  FIRST_REMINDER: 24, // 24 hours before
  SECOND_REMINDER: 1, // 1 hour before
}

/**
 * Default appointment duration in minutes
 */
export const DEFAULT_APPOINTMENT_DURATION = 30

/**
 * Get all appointment statuses as array (for validation schemas)
 */
export const APPOINTMENT_STATUS_VALUES = [
  APPOINTMENT_STATUSES.PENDING,
  APPOINTMENT_STATUSES.SCHEDULED,
  APPOINTMENT_STATUSES.CONFIRMED,
  APPOINTMENT_STATUSES.IN_PROGRESS,
  APPOINTMENT_STATUSES.COMPLETED,
  APPOINTMENT_STATUSES.CANCELLED,
  APPOINTMENT_STATUSES.NO_SHOW,
] as const

/**
 * Get all appointment types as array (for validation schemas)
 */
export const APPOINTMENT_TYPE_VALUES = [
  APPOINTMENT_TYPES.CHECKUP,
  APPOINTMENT_TYPES.VACCINATION,
  APPOINTMENT_TYPES.SURGERY,
  APPOINTMENT_TYPES.EMERGENCY,
  APPOINTMENT_TYPES.FOLLOW_UP,
  APPOINTMENT_TYPES.GROOMING,
  APPOINTMENT_TYPES.DENTAL,
] as const
