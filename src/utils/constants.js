export const USER_ROLES = {
  ADMIN: 'admin',
  DENTIST: 'dentist',
  ASSISTANT: 'assistant',
  RECEPTIONIST: 'receptionist',
}

export const APPOINTMENT_TYPES = {
  CHECKUP: 'check-up',
  FILLING: 'filling',
  ROOT_CANAL: 'root-canal',
  IMPLANT: 'implant',
  EMERGENCY: 'emergency',
}

export const APPOINTMENT_TYPE_LABELS = {
  [APPOINTMENT_TYPES.CHECKUP]: 'Kontrol',
  [APPOINTMENT_TYPES.FILLING]: 'Dolgu',
  [APPOINTMENT_TYPES.ROOT_CANAL]: 'Kanal Tedavisi',
  [APPOINTMENT_TYPES.IMPLANT]: 'İmplant',
  [APPOINTMENT_TYPES.EMERGENCY]: 'Acil',
}

export const APPOINTMENT_STATUS = {
  SCHEDULED: 'scheduled',
  CONFIRMED: 'confirmed',
  IN_PROGRESS: 'in-progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
}

export const APPOINTMENT_STATUS_LABELS = {
  [APPOINTMENT_STATUS.SCHEDULED]: 'Planlandı',
  [APPOINTMENT_STATUS.CONFIRMED]: 'Onaylandı',
  [APPOINTMENT_STATUS.IN_PROGRESS]: 'Devam Ediyor',
  [APPOINTMENT_STATUS.COMPLETED]: 'Tamamlandı',
  [APPOINTMENT_STATUS.CANCELLED]: 'İptal Edildi',
}

export const GENDERS = {
  MALE: 'male',
  FEMALE: 'female',
  OTHER: 'other',
}

export const GENDER_LABELS = {
  [GENDERS.MALE]: 'Erkek',
  [GENDERS.FEMALE]: 'Kadın',
  [GENDERS.OTHER]: 'Diğer',
}

