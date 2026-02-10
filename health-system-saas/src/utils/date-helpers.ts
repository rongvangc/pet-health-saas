/**
 * Date & Time Utilities
 */

/**
 * Format date to ISO string (YYYY-MM-DD)
 */
export function formatDateToISO(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toISOString().split('T')[0]
}

/**
 * Format datetime to ISO string with time (YYYY-MM-DD HH:mm:ss)
 */
export function formatDateTimeToISO(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toISOString().replace('T', ' ').split('.')[0]
}

/**
 * Add days to a date
 */
export function addDays(date: Date | string, days: number): Date {
  const d = typeof date === 'string' ? new Date(date) : date
  const result = new Date(d)
  result.setDate(result.getDate() + days)
  return result
}

/**
 * Add hours to a date
 */
export function addHours(date: Date | string, hours: number): Date {
  const d = typeof date === 'string' ? new Date(date) : date
  const result = new Date(d)
  result.setHours(result.getHours() + hours)
  return result
}

/**
 * Check if date is in the past
 */
export function isPastDate(date: Date | string): boolean {
  const d = typeof date === 'string' ? new Date(date) : date
  return d < new Date()
}

/**
 * Check if date is in the future
 */
export function isFutureDate(date: Date | string): boolean {
  const d = typeof date === 'string' ? new Date(date) : date
  return d > new Date()
}

/**
 * Get days until date
 */
export function daysUntil(date: Date | string): number {
  const d = typeof date === 'string' ? new Date(date) : date
  const now = new Date()
  const diffTime = d.getTime() - now.getTime()
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
}

/**
 * Check if date is overdue (past due date)
 */
export function isOverdue(dueDate: Date | string, overdueDays: number = 5): boolean {
  const days = daysUntil(dueDate)
  return days < -overdueDays
}

/**
 * Convert age from birthdate
 */
export function calculateAge(birthDate: Date | string): { years: number; months: number } {
  const bd = typeof birthDate === 'string' ? new Date(birthDate) : birthDate
  const now = new Date()
  
  let years = now.getFullYear() - bd.getFullYear()
  let months = now.getMonth() - bd.getMonth()
  
  if (months < 0) {
    years--
    months += 12
  }
  
  return { years, months }
}

/**
 * Get week number of year
 */
export function getWeekNumber(date: Date | string): number {
  const d = typeof date === 'string' ? new Date(date) : date
  const firstDayOfYear = new Date(d.getFullYear(), 0, 1)
  const pastDaysOfYear = (d.getTime() - firstDayOfYear.getTime()) / 86400000
  return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7)
}

/**
 * Start of day (00:00:00)
 */
export function startOfDay(date: Date | string): Date {
  const d = typeof date === 'string' ? new Date(date) : date
  const result = new Date(d)
  result.setHours(0, 0, 0, 0)
  return result
}

/**
 * End of day (23:59:59)
 */
export function endOfDay(date: Date | string): Date {
  const d = typeof date === 'string' ? new Date(date) : date
  const result = new Date(d)
  result.setHours(23, 59, 59, 999)
  return result
}

/**
 * Start of month
 */
export function startOfMonth(date: Date | string): Date {
  const d = typeof date === 'string' ? new Date(date) : date
  const result = new Date(d.getFullYear(), d.getMonth(), 1)
  return result
}

/**
 * End of month
 */
export function endOfMonth(date: Date | string): Date {
  const d = typeof date === 'string' ? new Date(date) : date
  const result = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999)
  return result
}
