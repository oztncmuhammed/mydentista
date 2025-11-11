import { create } from 'zustand'
import { mockAppointments } from '../utils/mockData'

const useAppointmentStore = create((set, get) => ({
  appointments: mockAppointments,
  selectedAppointment: null,
  filters: {
    dentistId: '',
    roomId: '',
    date: '',
    status: '',
    type: '',
  },
  
  setSelectedAppointment: (appointment) => set({ selectedAppointment: appointment }),
  
  setFilters: (filters) => set((state) => ({
    filters: { ...state.filters, ...filters },
  })),
  
  resetFilters: () => set({
    filters: {
      dentistId: '',
      roomId: '',
      date: '',
      status: '',
      type: '',
    },
  }),
  
  getFilteredAppointments: () => {
    const { appointments, filters } = get()
    return appointments.filter((apt) => {
      if (filters.dentistId && apt.dentistId !== filters.dentistId) return false
      if (filters.roomId && apt.roomId !== filters.roomId) return false
      if (filters.date && apt.date !== filters.date) return false
      if (filters.status && apt.status !== filters.status) return false
      if (filters.type && apt.type !== filters.type) return false
      return true
    })
  },
  
  getAppointmentsByDate: (date) => {
    const { appointments } = get()
    return appointments.filter((apt) => apt.date === date)
  },
  
  getAppointmentsByDateRange: (startDate, endDate) => {
    const { appointments } = get()
    return appointments.filter((apt) => {
      const aptDate = new Date(apt.date)
      return aptDate >= startDate && aptDate <= endDate
    })
  },
  
  addAppointment: (appointment) => set((state) => ({
    appointments: [...state.appointments, {
      ...appointment,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      createdById: appointment.createdById || null,
      createdByName: appointment.createdByName || null,
    }],
  })),
  
  updateAppointment: (id, updates) => set((state) => ({
    appointments: state.appointments.map((apt) =>
      apt.id === id ? { ...apt, ...updates } : apt
    ),
  })),
  
  deleteAppointment: (id) => set((state) => ({
    appointments: state.appointments.filter((apt) => apt.id !== id),
  })),
  
  checkOverlap: (dentistId, roomId, date, startTime, endTime, excludeId = null) => {
    const { appointments } = get()
    return appointments.some((apt) => {
      if (excludeId && apt.id === excludeId) return false
      if (apt.date !== date) return false
      if (apt.status === 'cancelled') return false
      
      const sameDentist = dentistId && apt.dentistId === dentistId
      const sameRoom = roomId && apt.roomId === roomId
      
      if (!sameDentist && !sameRoom) return false
      
      const aptStart = apt.startTime
      const aptEnd = apt.endTime
      
      return (
        (startTime >= aptStart && startTime < aptEnd) ||
        (endTime > aptStart && endTime <= aptEnd) ||
        (startTime <= aptStart && endTime >= aptEnd)
      )
    })
  },
}))

export default useAppointmentStore

