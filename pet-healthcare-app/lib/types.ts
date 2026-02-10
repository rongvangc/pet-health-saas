/**
 * Type definitions for API entities
 */

import {
    AppointmentStatus,
    AppointmentType,
    MedicalRecordType,
    PaymentStatus,
    PetGender,
    PetSpecies,
    UserRole,
} from "@/constants/Enums";

// ==================== User & Auth ====================

export interface User {
  id: string;
  clerkId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  role: UserRole;
  organizationId?: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: UserRole;
}

// ==================== Pet ====================

export interface Pet {
  id: string;
  ownerId: string;
  clinicId: string;
  name: string;
  species: PetSpecies;
  breed?: string;
  dateOfBirth?: string;
  gender: PetGender;
  weight?: number;
  color?: string;
  microchipNumber?: string;
  photoUrl?: string;
  allergies?: string;
  specialConditions?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;

  // Relations
  owner?: PetOwner;
}

export interface CreatePetRequest {
  name: string;
  species: PetSpecies;
  breed?: string;
  dateOfBirth?: string;
  gender: PetGender;
  weight?: number;
  color?: string;
  microchipNumber?: string;
  allergies?: string;
  specialConditions?: string;
}

export interface UpdatePetRequest extends Partial<CreatePetRequest> {}

// ==================== Pet Owner ====================

export interface PetOwner {
  id: string;
  userId: string;
  clinicId: string;
  name: string;
  phone: string;
  email: string;
  address?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  createdAt: string;
  updatedAt: string;

  // Relations
  pets?: Pet[];
}

// ==================== Appointment ====================

export interface Appointment {
  id: string;
  clinicId: string;
  petId: string;
  ownerId: string;
  vetId?: string;
  appointmentType: AppointmentType;
  status: AppointmentStatus;
  scheduledAt: string;
  duration: number;
  notes?: string;
  symptoms?: string;
  checkedInAt?: string;
  completedAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;

  // Relations
  pet?: Pet;
  owner?: PetOwner;
  vet?: User;
  clinic?: Clinic;
}

export interface CreateAppointmentRequest {
  petId: string;
  scheduledAt: string; // ISO datetime string
  durationMinutes?: number;
  type: string; // Appointment type (e.g., 'consultation', 'vaccination', 'surgery', 'checkup')
  reason?: string;
  vetId?: string;
  notes?: string;
}

export interface UpdateAppointmentRequest {
  scheduledAt?: string;
  status?: AppointmentStatus;
  notes?: string;
  vetId?: string;
}

export interface AvailableSlot {
  startTime: string;
  endTime: string;
  vetId?: string;
  vetName?: string;
}

export interface AppointmentFilters {
  status?: AppointmentStatus;
  petId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

// ==================== Clinic ====================

export interface Clinic {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  logoUrl?: string;
  timezone: string;
  currency: string;
  operatingHours?: OperatingHours;
  subscriptionTier: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface OperatingHours {
  monday?: DaySchedule;
  tuesday?: DaySchedule;
  wednesday?: DaySchedule;
  thursday?: DaySchedule;
  friday?: DaySchedule;
  saturday?: DaySchedule;
  sunday?: DaySchedule;
}

export interface DaySchedule {
  open: string;
  close: string;
  closed?: boolean;
}

export interface Service {
  id: string;
  clinicId: string;
  name: string;
  description?: string;
  duration: number;
  price: number;
  category: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

// ==================== Medical Records ====================

export interface MedicalRecord {
  id: string;
  petId: string;
  clinicId: string;
  vetId: string;
  recordType: MedicalRecordType;
  date: string;
  diagnosis?: string;
  treatment?: string;
  notes?: string;
  prescriptions?: Prescription[];
  attachments?: Attachment[];
  createdAt: string;
  updatedAt: string;

  // Relations
  pet?: Pet;
  vet?: User;
}

export interface Prescription {
  id: string;
  medicationName: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
}

export interface Attachment {
  id: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  uploadedAt: string;
}

// ==================== Timeline ====================

export interface TimelineEvent {
  id: string;
  type: MedicalRecordType;
  date: string;
  title: string;
  description?: string;
  vetName?: string;
  clinicName?: string;
  recordId?: string;
}

// ==================== Billing ====================

export interface Invoice {
  id: string;
  clinicId: string;
  appointmentId: string;
  ownerId: string;
  totalAmount: number;
  paidAmount: number;
  status: PaymentStatus;
  dueDate?: string;
  paidAt?: string;
  items: InvoiceItem[];
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

// ==================== Notification ====================

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  data?: Record<string, any>;
  createdAt: string;
}

// ==================== API Response Wrappers ====================

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
  statusCode: number;
}
