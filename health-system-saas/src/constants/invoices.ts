/**
 * Billing & Invoice Constants
 */

export const INVOICE_STATUSES = {
  PENDING: 'pending',
  PARTIAL: 'partial',
  PAID: 'paid',
  OVERDUE: 'overdue',
  CANCELLED: 'cancelled',
} as const

export type InvoiceStatus = (typeof INVOICE_STATUSES)[keyof typeof INVOICE_STATUSES]

export const PAYMENT_METHODS = {
  CASH: 'cash',
  CREDIT_CARD: 'credit_card',
  DEBIT_CARD: 'debit_card',
  BANK_TRANSFER: 'bank_transfer',
  E_WALLET: 'e_wallet',
  CHECK: 'check',
  INSURANCE: 'insurance',
} as const

export type PaymentMethod = (typeof PAYMENT_METHODS)[keyof typeof PAYMENT_METHODS]

/**
 * Invoice numbering format: INV-YYYY-NNNN
 * Example: INV-2026-0001
 */
export const INVOICE_NUMBER_PREFIX = 'INV'

/**
 * Payment terms in days
 */
export const PAYMENT_TERMS = {
  IMMEDIATE: 0,
  NET_7: 7,
  NET_14: 14,
  NET_30: 30,
}

/**
 * Overdue threshold in days
 */
export const OVERDUE_THRESHOLD_DAYS = 5

/**
 * Common service fees
 */
export const COMMON_SERVICES = {
  CONSULTATION: { name: 'General Consultation', defaultPrice: 500000 }, // VND
  VACCINATION: { name: 'Vaccination', defaultPrice: 300000 },
  CHECKUP: { name: 'Check-up', defaultPrice: 400000 },
  SURGERY: { name: 'Surgery', defaultPrice: 2000000 },
  DENTAL_CLEANING: { name: 'Dental Cleaning', defaultPrice: 1500000 },
  LAB_TEST: { name: 'Lab Test', defaultPrice: 800000 },
  EMERGENCY_VISIT: { name: 'Emergency Visit', defaultPrice: 1000000 },
  GROOMING: { name: 'Grooming', defaultPrice: 600000 },
}
