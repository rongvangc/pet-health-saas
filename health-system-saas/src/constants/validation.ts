/**
 * Validation Constants
 * Centralized min/max lengths and validation rules
 */

// String length validation
export const STRING_LENGTHS = {
  // Minimum lengths
  MIN_SHORT: 1,      // Very short fields (e.g., single letter, abbreviation)
  MIN_NAME: 2,       // Names, titles
  MIN_DESCRIPTION: 1, // Descriptions can be very short
  MIN_ADDRESS: 5,    // Addresses need minimum length
  
  // Maximum lengths
  MAX_SHORT: 20,     // Short fields (e.g., status tags, abbreviations)
  MAX_NAME: 100,     // Names, titles, breeds
  MAX_EMAIL: 100,    // Email addresses
  MAX_DESCRIPTION: 500, // General descriptions
  MAX_ADDRESS: 300,  // Street addresses
  MAX_NOTES: 1000,   // Long notes, medical records, prescriptions
  MAX_LONG_NOTES: 2000, // Very long medical notes and treatment plans
  MAX_REASON: 500,   // Cancellation reasons
  MAX_PHONE: 20,     // Phone numbers (international format with +)
} as const

// Appointment validation
export const APPOINTMENT_VALIDATION = {
  DURATION_MIN: 15,      // Minimum 15 minutes
  DURATION_MAX: 480,     // Maximum 8 hours (480 minutes)
  DEFAULT_DURATION: 30,  // Default 30 minute appointment
} as const

// Number validation
export const NUMBER_VALIDATION = {
  MAX_SAFE_INTEGER: Number.MAX_SAFE_INTEGER,
  APPOINTMENT_LIMIT_PER_DAY: 100, // Prevent brute force booking
  BATCH_SIZE: 50, // For pagination/bulk operations
} as const

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
  SEARCH_DEFAULT_LIMIT: 10,
  SEARCH_MAX_LIMIT: 50,
} as const
