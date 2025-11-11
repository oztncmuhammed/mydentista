import { create } from 'zustand'
import { mockPatients } from '../utils/mockData'

const usePatientStore = create((set, get) => ({
  patients: mockPatients.map(patient => ({
    ...patient,
    xrays: patient.xrays || [],
    treatmentNotes: patient.treatmentNotes || [],
  })),
  selectedPatient: null,
  searchQuery: '',
  
  setSelectedPatient: (patient) => set({ selectedPatient: patient }),
  
  setSearchQuery: (query) => set({ searchQuery: query }),
  
  getFilteredPatients: () => {
    const { patients, searchQuery } = get()
    if (!searchQuery) return patients
    
    const query = searchQuery.toLowerCase()
    return patients.filter((patient) =>
      patient.name.toLowerCase().includes(query) ||
      patient.phone.includes(query) ||
      patient.email.toLowerCase().includes(query)
    )
  },
  
  getPatientById: (id) => {
    const { patients } = get()
    return patients.find((p) => p.id === id)
  },
  
  addPatient: (patient) => set((state) => ({
    patients: [...state.patients, {
      ...patient,
      id: Date.now().toString(),
      xrays: [],
      treatmentNotes: [],
      createdAt: new Date().toISOString(),
    }],
  })),
  
  updatePatient: (id, updates) => set((state) => ({
    patients: state.patients.map((p) =>
      p.id === id ? { ...p, ...updates } : p
    ),
  })),
  
  deletePatient: (id) => set((state) => ({
    patients: state.patients.filter((p) => p.id !== id),
  })),

  // X-Ray operations
  addXray: (patientId, xray) => set((state) => ({
    patients: state.patients.map((p) =>
      p.id === patientId
        ? {
            ...p,
            xrays: [
              ...(p.xrays || []),
              {
                ...xray,
                id: Date.now().toString(),
                uploadedAt: new Date().toISOString(),
              },
            ],
          }
        : p
    ),
  })),

  deleteXray: (patientId, xrayId) => set((state) => ({
    patients: state.patients.map((p) =>
      p.id === patientId
        ? {
            ...p,
            xrays: (p.xrays || []).filter((x) => x.id !== xrayId),
          }
        : p
    ),
  })),

  // Treatment Notes operations
  addTreatmentNote: (patientId, note, createdBy) => set((state) => ({
    patients: state.patients.map((p) =>
      p.id === patientId
        ? {
            ...p,
            treatmentNotes: [
              ...(p.treatmentNotes || []),
              {
                ...note,
                id: Date.now().toString(),
                createdAt: new Date().toISOString(),
                createdBy: createdBy || 'Sistem',
              },
            ],
          }
        : p
    ),
  })),

  updateTreatmentNote: (patientId, noteId, updates) => set((state) => ({
    patients: state.patients.map((p) =>
      p.id === patientId
        ? {
            ...p,
            treatmentNotes: (p.treatmentNotes || []).map((note) =>
              note.id === noteId
                ? { ...note, ...updates, updatedAt: new Date().toISOString() }
                : note
            ),
          }
        : p
    ),
  })),

  deleteTreatmentNote: (patientId, noteId) => set((state) => ({
    patients: state.patients.map((p) =>
      p.id === patientId
        ? {
            ...p,
            treatmentNotes: (p.treatmentNotes || []).filter((n) => n.id !== noteId),
          }
        : p
    ),
  })),
}))

export default usePatientStore

