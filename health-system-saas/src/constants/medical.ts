/**
 * Medical Records & Prescriptions Constants
 */

export const MEDICAL_RECORD_TYPES = {
  CONSULTATION: 'consultation',
  FOLLOW_UP: 'follow_up',
  VACCINATION: 'vaccination',
  SURGERY: 'surgery',
  EMERGENCY: 'emergency',
  PREVENTIVE: 'preventive',
} as const

export const COMMON_DIAGNOSES = [
  'Healthy - No issues',
  'Skin infection',
  'Ear infection',
  'Urinary tract infection',
  'Gastroenteritis',
  'Arthritis',
  'Obesity',
  'Diabetes mellitus',
  'Hypothyroidism',
  'Kidney disease',
  'Heart disease',
  'Allergic reaction',
  'Dental disease',
  'Eye infection',
  'Respiratory infection',
  'Parasitic infection',
  'Limping/Lameness',
  'Behavioral issue',
]

export const LAB_TEST_TYPES = [
  'Blood work',
  'Complete Blood Count (CBC)',
  'Blood chemistry panel',
  'Urinalysis',
  'Fecal exam',
  'X-ray',
  'Ultrasound',
  'CT scan',
  'Skin culture',
  'Allergy test',
  'Thyroid panel',
  'Cardiac ultrasound',
]

export const COMMON_MEDICATIONS = [
  'Amoxicillin',
  'Cephalexin',
  'Doxycycline',
  'Metronidazole',
  'Itraconazole',
  'Prednisone',
  'Dexamethasone',
  'Meloxicam',
  'Carprofen',
  'Gabapentin',
  'Tramadol',
  'Omeprazole',
  'Metoclopramide',
  'Loperamide',
  'Furosemide',
  'Lisinopril',
  'Insulin',
  'Levothyroxine',
  'Praziquantel',
  'Ivermectin',
]

export const MEDICATION_FREQUENCIES = [
  'Once daily',
  'Twice daily',
  'Three times daily',
  'Four times daily',
  'Every 12 hours',
  'Every 8 hours',
  'Every 6 hours',
  'Once weekly',
  'Every other day',
  'As needed',
]

export const VACCINE_TYPES = [
  'Rabies',
  'DHPP (Distemper, Hepatitis, Parvovirus, Parainfluenza)',
  'Bordetella',
  'Leptospirosis',
  'Lyme disease',
  'FeLV (Feline Leukemia)',
  'FVRCP (Feline Viral Rhinotracheitis, Calicivirus, Panleukopenia)',
  'Chlamydia',
  'FIP (Feline Infectious Peritonitis)',
  'Giardia',
  'H3N2 (Canine Influenza)',
  'H3N8 (Canine Influenza)',
  'COVID-19',
]

export const VACCINE_INTERVALS_DAYS = {
  PUPPY_KITTEN: 21, // 3 weeks between boosters
  BOOSTER: 365, // 1 year
  RABIES: 1095, // 3 years (some protocols)
}
