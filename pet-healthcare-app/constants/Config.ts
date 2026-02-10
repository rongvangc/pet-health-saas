/**
 * App-wide configuration constants
 */

export const Config = {
  // API Configuration
  API_BASE_URL: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000',
  API_TIMEOUT: 30000, // 30 seconds
  
  // Clerk Authentication
  CLERK_PUBLISHABLE_KEY: process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY || '',
  
  // App Configuration
  APP_NAME: 'Pet Healthcare',
  APP_VERSION: '1.0.0',
  
  // Feature Flags
  FEATURES: {
    BIOMETRIC_AUTH: true,
    OFFLINE_MODE: false,
    PUSH_NOTIFICATIONS: true,
  },
  
  // Pagination
  DEFAULT_PAGE_SIZE: 20,
  
  // File Upload
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
  
  // Date/Time
  DATE_FORMAT: 'DD/MM/YYYY',
  TIME_FORMAT: 'HH:mm',
  DATETIME_FORMAT: 'DD/MM/YYYY HH:mm',
} as const;

export default Config;
