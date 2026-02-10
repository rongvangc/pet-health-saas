/**
 * App-wide enums and constant values
 */

export enum UserRole {
  OWNER = 'owner',
  ADMIN = 'admin',
  VET = 'vet',
  NURSE = 'nurse',
  RECEPTIONIST = 'receptionist',
}

export enum PetSpecies {
  DOG = 'dog',
  CAT = 'cat',
  BIRD = 'bird',
  RABBIT = 'rabbit',
  HAMSTER = 'hamster',
  GUINEA_PIG = 'guinea_pig',
  FISH = 'fish',
  REPTILE = 'reptile',
  OTHER = 'other',
}

export enum PetGender {
  MALE = 'male',
  FEMALE = 'female',
  UNKNOWN = 'unknown',
}

export enum AppointmentStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CHECKED_IN = 'checked_in',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  NO_SHOW = 'no_show',
}

export enum AppointmentType {
  CONSULTATION = 'consultation',
  VACCINATION = 'vaccination',
  SURGERY = 'surgery',
  GROOMING = 'grooming',
  CHECKUP = 'checkup',
  EMERGENCY = 'emergency',
  FOLLOW_UP = 'follow_up',
  DENTAL = 'dental',
  LAB_TEST = 'lab_test',
}

export enum MedicalRecordType {
  CONSULTATION = 'consultation',
  VACCINATION = 'vaccination',
  SURGERY = 'surgery',
  LAB_RESULT = 'lab_result',
  PRESCRIPTION = 'prescription',
  DIAGNOSTIC = 'diagnostic',
}

export enum PaymentStatus {
  PENDING = 'pending',
  PAID = 'paid',
  PARTIALLY_PAID = 'partially_paid',
  OVERDUE = 'overdue',
  CANCELLED = 'cancelled',
}

export enum NotificationType {
  APPOINTMENT_REMINDER = 'appointment_reminder',
  APPOINTMENT_CONFIRMED = 'appointment_confirmed',
  APPOINTMENT_CANCELLED = 'appointment_cancelled',
  VACCINATION_DUE = 'vaccination_due',
  LAB_RESULTS_READY = 'lab_results_ready',
  PRESCRIPTION_REFILL = 'prescription_refill',
  PAYMENT_DUE = 'payment_due',
  GENERAL = 'general',
}

// UI Constants
export const SPECIES_ICONS: Record<PetSpecies, string> = {
  [PetSpecies.DOG]: '🐕',
  [PetSpecies.CAT]: '🐈',
  [PetSpecies.BIRD]: '🦜',
  [PetSpecies.RABBIT]: '🐇',
  [PetSpecies.HAMSTER]: '🐹',
  [PetSpecies.GUINEA_PIG]: '🐹',
  [PetSpecies.FISH]: '🐠',
  [PetSpecies.REPTILE]: '🦎',
  [PetSpecies.OTHER]: '🐾',
};

export const SPECIES_LABELS: Record<PetSpecies, string> = {
  [PetSpecies.DOG]: 'Dog',
  [PetSpecies.CAT]: 'Cat',
  [PetSpecies.BIRD]: 'Bird',
  [PetSpecies.RABBIT]: 'Rabbit',
  [PetSpecies.HAMSTER]: 'Hamster',
  [PetSpecies.GUINEA_PIG]: 'Guinea Pig',
  [PetSpecies.FISH]: 'Fish',
  [PetSpecies.REPTILE]: 'Reptile',
  [PetSpecies.OTHER]: 'Other',
};

export const APPOINTMENT_STATUS_COLORS: Record<AppointmentStatus, string> = {
  [AppointmentStatus.PENDING]: '#f59e0b',
  [AppointmentStatus.CONFIRMED]: '#3b82f6',
  [AppointmentStatus.CHECKED_IN]: '#8b5cf6',
  [AppointmentStatus.IN_PROGRESS]: '#06b6d4',
  [AppointmentStatus.COMPLETED]: '#10b981',
  [AppointmentStatus.CANCELLED]: '#ef4444',
  [AppointmentStatus.NO_SHOW]: '#6b7280',
};

export const APPOINTMENT_TYPE_LABELS: Record<AppointmentType, string> = {
  [AppointmentType.CONSULTATION]: 'Consultation',
  [AppointmentType.VACCINATION]: 'Vaccination',
  [AppointmentType.SURGERY]: 'Surgery',
  [AppointmentType.GROOMING]: 'Grooming',
  [AppointmentType.CHECKUP]: 'Check-up',
  [AppointmentType.EMERGENCY]: 'Emergency',
  [AppointmentType.FOLLOW_UP]: 'Follow-up',
  [AppointmentType.DENTAL]: 'Dental',
  [AppointmentType.LAB_TEST]: 'Lab Test',
};
