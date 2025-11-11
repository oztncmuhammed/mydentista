import { create } from 'zustand'

// Mock treatment data
const mockTreatments = [
  {
    id: '1',
    patientId: '1',
    patientName: 'Ali Veli',
    dentistId: '1',
    dentistName: 'Dr. Ahmet Yılmaz',
    treatmentType: 'filling',
    treatmentTypeLabel: 'Dolgu',
    toothNumber: '16',
    description: 'Üst sol azı diş dolgusu',
    date: '2024-01-15',
    status: 'completed',
    cost: 500,
    notes: 'Başarılı bir şekilde tamamlandı',
    createdAt: '2024-01-15T10:00:00',
  },
  {
    id: '2',
    patientId: '2',
    patientName: 'Fatma Yılmaz',
    dentistId: '2',
    dentistName: 'Dr. Ayşe Demir',
    treatmentType: 'root-canal',
    treatmentTypeLabel: 'Kanal Tedavisi',
    toothNumber: '36',
    description: 'Alt sağ azı diş kanal tedavisi',
    date: '2024-01-20',
    status: 'in-progress',
    cost: 1500,
    notes: 'İkinci seans tamamlandı',
    createdAt: '2024-01-20T14:00:00',
  },
  {
    id: '3',
    patientId: '1',
    patientName: 'Ali Veli',
    dentistId: '1',
    dentistName: 'Dr. Ahmet Yılmaz',
    treatmentType: 'checkup',
    treatmentTypeLabel: 'Kontrol',
    toothNumber: null,
    description: 'Rutin kontrol',
    date: '2024-01-25',
    status: 'completed',
    cost: 200,
    notes: 'Genel kontrol yapıldı',
    createdAt: '2024-01-25T09:00:00',
  },
]

const TREATMENT_TYPES = {
  checkup: 'Kontrol',
  filling: 'Dolgu',
  'root-canal': 'Kanal Tedavisi',
  extraction: 'Çekim',
  crown: 'Kron',
  implant: 'İmplant',
  cleaning: 'Temizlik',
  orthodontic: 'Ortodontik',
  other: 'Diğer',
}

const TREATMENT_STATUS = {
  planned: 'Planlandı',
  'in-progress': 'Devam Ediyor',
  completed: 'Tamamlandı',
  cancelled: 'İptal Edildi',
}

const useTreatmentStore = create((set, get) => ({
  treatments: mockTreatments,
  selectedTreatment: null,
  filters: {
    patientId: '',
    status: '',
    treatmentType: '',
    dateFrom: '',
    dateTo: '',
    searchQuery: '',
  },
  
  setSelectedTreatment: (treatment) => set({ selectedTreatment: treatment }),
  
  setFilters: (filters) => set((state) => ({
    filters: { ...state.filters, ...filters },
  })),
  
  resetFilters: () => set({
    filters: {
      patientId: '',
      status: '',
      treatmentType: '',
      dateFrom: '',
      dateTo: '',
      searchQuery: '',
    },
  }),
  
  getFilteredTreatments: () => {
    const { treatments, filters } = get()
    return treatments.filter((treatment) => {
      if (filters.patientId && treatment.patientId !== filters.patientId) return false
      if (filters.status && treatment.status !== filters.status) return false
      if (filters.treatmentType && treatment.treatmentType !== filters.treatmentType) return false
      if (filters.dateFrom && treatment.date < filters.dateFrom) return false
      if (filters.dateTo && treatment.date > filters.dateTo) return false
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase()
        return (
          treatment.patientName.toLowerCase().includes(query) ||
          treatment.treatmentTypeLabel.toLowerCase().includes(query) ||
          treatment.description.toLowerCase().includes(query)
        )
      }
      return true
    })
  },
  
  getTreatmentsByDentist: (dentistId) => {
    const { treatments } = get()
    return treatments.filter((t) => t.dentistId === dentistId)
  },
  
  getTreatmentsByPatient: (patientId) => {
    const { treatments } = get()
    return treatments.filter((t) => t.patientId === patientId)
  },
  
  getTreatmentById: (id) => {
    const { treatments } = get()
    return treatments.find((t) => t.id === id)
  },
  
  addTreatment: (treatment) => set((state) => ({
    treatments: [...state.treatments, {
      ...treatment,
      id: Date.now().toString(),
      treatmentTypeLabel: TREATMENT_TYPES[treatment.treatmentType] || treatment.treatmentType,
      createdAt: new Date().toISOString(),
      status: treatment.status || 'planned',
    }],
  })),
  
  updateTreatment: (id, updates) => set((state) => ({
    treatments: state.treatments.map((t) =>
      t.id === id ? { 
        ...t, 
        ...updates,
        treatmentTypeLabel: updates.treatmentType ? TREATMENT_TYPES[updates.treatmentType] || updates.treatmentType : t.treatmentTypeLabel,
      } : t
    ),
  })),
  
  deleteTreatment: (id) => set((state) => ({
    treatments: state.treatments.filter((t) => t.id !== id),
  })),
  
  getTreatmentStats: (dentistId, dateFrom, dateTo) => {
    const { treatments } = get()
    let filtered = treatments
    
    if (dentistId) {
      filtered = filtered.filter((t) => t.dentistId === dentistId)
    }
    if (dateFrom) {
      filtered = filtered.filter((t) => t.date >= dateFrom)
    }
    if (dateTo) {
      filtered = filtered.filter((t) => t.date <= dateTo)
    }
    
    return {
      total: filtered.length,
      completed: filtered.filter((t) => t.status === 'completed').length,
      inProgress: filtered.filter((t) => t.status === 'in-progress').length,
      planned: filtered.filter((t) => t.status === 'planned').length,
      totalRevenue: filtered
        .filter((t) => t.status === 'completed')
        .reduce((sum, t) => sum + (t.cost || 0), 0),
    }
  },
  
  getTreatmentsByType: (dentistId, dateFrom, dateTo) => {
    const { treatments } = get()
    let filtered = treatments
    
    if (dentistId) {
      filtered = filtered.filter((t) => t.dentistId === dentistId)
    }
    if (dateFrom) {
      filtered = filtered.filter((t) => t.date >= dateFrom)
    }
    if (dateTo) {
      filtered = filtered.filter((t) => t.date <= dateTo)
    }
    
    const byType = {}
    filtered.forEach((t) => {
      const type = t.treatmentTypeLabel || t.treatmentType
      byType[type] = (byType[type] || 0) + 1
    })
    
    return byType
  },
}))

export default useTreatmentStore
export { TREATMENT_TYPES, TREATMENT_STATUS }

