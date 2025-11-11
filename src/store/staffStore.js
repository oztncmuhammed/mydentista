import { create } from 'zustand'
import { USER_ROLES } from '../utils/constants'

// Mock staff data
const mockStaff = [
  {
    id: '1',
    name: 'Dr. Ahmet Yılmaz',
    email: 'ahmet@mydentista.com',
    phone: '0532 111 22 33',
    role: USER_ROLES.DENTIST,
    specialty: 'Ortodonti',
    status: 'active',
    hireDate: '2020-01-15',
    salary: 25000,
    address: 'İstanbul, Türkiye',
    emergencyContact: '0532 111 22 34',
    notes: 'Uzman diş hekimi',
    createdAt: '2020-01-15T10:00:00',
  },
  {
    id: '2',
    name: 'Dr. Ayşe Demir',
    email: 'ayse@mydentista.com',
    phone: '0532 222 33 44',
    role: USER_ROLES.DENTIST,
    specialty: 'Protez',
    status: 'active',
    hireDate: '2019-06-01',
    salary: 25000,
    address: 'İstanbul, Türkiye',
    emergencyContact: '0532 222 33 45',
    notes: '',
    createdAt: '2019-06-01T10:00:00',
  },
  {
    id: '3',
    name: 'Mehmet Kaya',
    email: 'mehmet@mydentista.com',
    phone: '0532 333 44 55',
    role: USER_ROLES.RECEPTIONIST,
    specialty: null,
    status: 'active',
    hireDate: '2021-03-10',
    salary: 15000,
    address: 'İstanbul, Türkiye',
    emergencyContact: '0532 333 44 56',
    notes: 'Deneyimli resepsiyonist',
    createdAt: '2021-03-10T10:00:00',
  },
  {
    id: '4',
    name: 'Zeynep Yıldız',
    email: 'zeynep@mydentista.com',
    phone: '0532 444 55 66',
    role: USER_ROLES.ASSISTANT,
    specialty: null,
    status: 'active',
    hireDate: '2022-01-20',
    salary: 12000,
    address: 'İstanbul, Türkiye',
    emergencyContact: '0532 444 55 67',
    notes: '',
    createdAt: '2022-01-20T10:00:00',
  },
]

const useStaffStore = create((set, get) => ({
  staff: mockStaff,
  selectedStaff: null,
  filters: {
    role: '',
    status: '',
    searchQuery: '',
  },
  
  setSelectedStaff: (staff) => set({ selectedStaff: staff }),
  
  setFilters: (filters) => set((state) => ({
    filters: { ...state.filters, ...filters },
  })),
  
  resetFilters: () => set({
    filters: {
      role: '',
      status: '',
      searchQuery: '',
    },
  }),
  
  getFilteredStaff: () => {
    const { staff, filters } = get()
    return staff.filter((member) => {
      if (filters.role && member.role !== filters.role) return false
      if (filters.status && member.status !== filters.status) return false
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase()
        return (
          member.name.toLowerCase().includes(query) ||
          member.email.toLowerCase().includes(query) ||
          member.phone.includes(query)
        )
      }
      return true
    })
  },
  
  getStaffById: (id) => {
    const { staff } = get()
    return staff.find((s) => s.id === id)
  },
  
  getStaffByRole: (role) => {
    const { staff } = get()
    return staff.filter((s) => s.role === role && s.status === 'active')
  },
  
  addStaff: (staffMember) => set((state) => ({
    staff: [...state.staff, {
      ...staffMember,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      status: staffMember.status || 'active',
    }],
  })),
  
  updateStaff: (id, updates) => set((state) => ({
    staff: state.staff.map((s) =>
      s.id === id ? { ...s, ...updates } : s
    ),
  })),
  
  deleteStaff: (id) => set((state) => ({
    staff: state.staff.filter((s) => s.id !== id),
  })),
  
  getActiveStaffCount: () => {
    const { staff } = get()
    return staff.filter((s) => s.status === 'active').length
  },
  
  getStaffCountByRole: () => {
    const { staff } = get()
    const counts = {}
    staff.forEach((s) => {
      if (s.status === 'active') {
        counts[s.role] = (counts[s.role] || 0) + 1
      }
    })
    return counts
  },
}))

export default useStaffStore

