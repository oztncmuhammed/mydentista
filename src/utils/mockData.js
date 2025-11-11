import { APPOINTMENT_TYPES, APPOINTMENT_STATUS, GENDERS, USER_ROLES } from './constants'

// Mock Dentists
export const mockDentists = [
  { id: '1', name: 'Dr. Ahmet Yılmaz', specialty: 'Ortodonti', email: 'ahmet@mydentista.com' },
  { id: '2', name: 'Dr. Ayşe Demir', specialty: 'Protez', email: 'ayse@mydentista.com' },
  { id: '3', name: 'Dr. Mehmet Kaya', specialty: 'Periodontoloji', email: 'mehmet@mydentista.com' },
  { id: '4', name: 'Dr. Zeynep Şahin', specialty: 'Endodonti', email: 'zeynep@mydentista.com' },
]

// Mock Rooms
export const mockRooms = [
  { id: '1', name: 'Muayene 1', floor: '1' },
  { id: '2', name: 'Muayene 2', floor: '1' },
  { id: '3', name: 'Muayene 3', floor: '2' },
  { id: '4', name: 'Ameliyathane', floor: '2' },
]

// Mock Patients
export const mockPatients = [
  {
    id: '1',
    name: 'Ali Veli',
    phone: '0532 123 45 67',
    email: 'ali.veli@example.com',
    dateOfBirth: '1985-05-15',
    gender: GENDERS.MALE,
    allergies: 'Penisilin',
    notes: 'Düzenli hasta',
    createdAt: '2024-01-15T10:00:00',
  },
  {
    id: '2',
    name: 'Fatma Yılmaz',
    phone: '0533 234 56 78',
    email: 'fatma.yilmaz@example.com',
    dateOfBirth: '1990-08-22',
    gender: GENDERS.FEMALE,
    allergies: 'Yok',
    notes: 'İlk muayene',
    createdAt: '2024-01-20T14:30:00',
  },
  {
    id: '3',
    name: 'Mustafa Öz',
    phone: '0534 345 67 89',
    email: 'mustafa.oz@example.com',
    dateOfBirth: '1978-12-03',
    gender: GENDERS.MALE,
    allergies: 'Lateks',
    notes: 'Dişeti problemi',
    createdAt: '2024-01-10T09:15:00',
  },
  {
    id: '4',
    name: 'Elif Kaya',
    phone: '0535 456 78 90',
    email: 'elif.kaya@example.com',
    dateOfBirth: '1995-03-18',
    gender: GENDERS.FEMALE,
    allergies: 'Yok',
    notes: '',
    createdAt: '2024-01-25T11:00:00',
  },
  {
    id: '5',
    name: 'Can Yücel',
    phone: '0536 567 89 01',
    email: 'can.yucel@example.com',
    dateOfBirth: '1988-07-25',
    gender: GENDERS.MALE,
    allergies: 'Yok',
    notes: 'Ortodonti tedavisi',
    createdAt: '2024-01-18T16:45:00',
  },
]

// Mock Appointments
const today = new Date()
const tomorrow = new Date(today)
tomorrow.setDate(tomorrow.getDate() + 1)
const nextWeek = new Date(today)
nextWeek.setDate(nextWeek.getDate() + 7)

export const mockAppointments = [
  {
    id: '1',
    patientId: '1',
    patientName: 'Ali Veli',
    dentistId: '1',
    dentistName: 'Dr. Ahmet Yılmaz',
    roomId: '1',
    roomName: 'Muayene 1',
    type: APPOINTMENT_TYPES.CHECKUP,
    status: APPOINTMENT_STATUS.CONFIRMED,
    date: today.toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '09:30',
    notes: 'Rutin kontrol',
    createdAt: '2024-01-20T08:00:00',
  },
  {
    id: '2',
    patientId: '2',
    patientName: 'Fatma Yılmaz',
    dentistId: '2',
    dentistName: 'Dr. Ayşe Demir',
    roomId: '2',
    roomName: 'Muayene 2',
    type: APPOINTMENT_TYPES.FILLING,
    status: APPOINTMENT_STATUS.SCHEDULED,
    date: today.toISOString().split('T')[0],
    startTime: '10:00',
    endTime: '11:00',
    notes: 'Dolgu işlemi',
    createdAt: '2024-01-21T10:00:00',
  },
  {
    id: '3',
    patientId: '3',
    patientName: 'Mustafa Öz',
    dentistId: '3',
    dentistName: 'Dr. Mehmet Kaya',
    roomId: '3',
    roomName: 'Muayene 3',
    type: APPOINTMENT_TYPES.ROOT_CANAL,
    status: APPOINTMENT_STATUS.IN_PROGRESS,
    date: today.toISOString().split('T')[0],
    startTime: '14:00',
    endTime: '15:30',
    notes: 'Kanal tedavisi',
    createdAt: '2024-01-19T12:00:00',
  },
  {
    id: '4',
    patientId: '4',
    patientName: 'Elif Kaya',
    dentistId: '1',
    dentistName: 'Dr. Ahmet Yılmaz',
    roomId: '1',
    roomName: 'Muayene 1',
    type: APPOINTMENT_TYPES.CHECKUP,
    status: APPOINTMENT_STATUS.CONFIRMED,
    date: tomorrow.toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '09:30',
    notes: '',
    createdAt: '2024-01-22T09:00:00',
  },
  {
    id: '5',
    patientId: '5',
    patientName: 'Can Yücel',
    dentistId: '2',
    dentistName: 'Dr. Ayşe Demir',
    roomId: '2',
    roomName: 'Muayene 2',
    type: APPOINTMENT_TYPES.IMPLANT,
    status: APPOINTMENT_STATUS.SCHEDULED,
    date: tomorrow.toISOString().split('T')[0],
    startTime: '11:00',
    endTime: '12:30',
    notes: 'İmplant konsültasyonu',
    createdAt: '2024-01-21T15:00:00',
  },
  {
    id: '6',
    patientId: '1',
    patientName: 'Ali Veli',
    dentistId: '4',
    dentistName: 'Dr. Zeynep Şahin',
    roomId: '4',
    roomName: 'Ameliyathane',
    type: APPOINTMENT_TYPES.EMERGENCY,
    status: APPOINTMENT_STATUS.SCHEDULED,
    date: nextWeek.toISOString().split('T')[0],
    startTime: '10:00',
    endTime: '11:00',
    notes: 'Acil müdahale',
    createdAt: '2024-01-23T08:30:00',
  },
]

// Mock User (current logged in user)
export const mockUser = {
  id: '1',
  name: 'Dr. Ahmet Yılmaz',
  email: 'ahmet@mydentista.com',
  role: USER_ROLES.ADMIN,
  avatar: null,
}

