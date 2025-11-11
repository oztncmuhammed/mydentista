import { format, parseISO, isValid } from 'date-fns'
import { tr } from 'date-fns/locale'

export const formatDate = (date, formatStr = 'dd MMMM yyyy') => {
  if (!date) return ''
  try {
    const dateObj = typeof date === 'string' ? (date.includes('T') ? parseISO(date) : new Date(date)) : date
    if (!isValid(dateObj)) return date
    return format(dateObj, formatStr, { locale: tr })
  } catch {
    return date
  }
}

export const formatDateTime = (date, formatStr = 'dd MMMM yyyy HH:mm') => {
  if (!date) return ''
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date
    if (!isValid(dateObj)) return date
    return format(dateObj, formatStr, { locale: tr })
  } catch {
    return date
  }
}

export const formatTime = (time) => {
  if (!time) return ''
  // If it's already in HH:mm format, return as is
  if (typeof time === 'string' && /^\d{2}:\d{2}$/.test(time)) {
    return time
  }
  try {
    const dateObj = typeof time === 'string' ? parseISO(time) : time
    if (!isValid(dateObj)) return time
    return format(dateObj, 'HH:mm', { locale: tr })
  } catch {
    return time
  }
}

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
  }).format(amount)
}

