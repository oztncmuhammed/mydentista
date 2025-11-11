import { create } from 'zustand'
import { mockRooms } from '../utils/mockData'

const useRoomStore = create((set, get) => ({
  rooms: mockRooms.map(room => ({
    ...room,
    equipment: room.equipment || [],
    status: room.status || 'available',
    capacity: room.capacity || 1,
    notes: room.notes || '',
  })),
  selectedRoom: null,
  filters: {
    floor: '',
    status: '',
    searchQuery: '',
  },
  
  setSelectedRoom: (room) => set({ selectedRoom: room }),
  
  setFilters: (filters) => set((state) => ({
    filters: { ...state.filters, ...filters },
  })),
  
  resetFilters: () => set({
    filters: {
      floor: '',
      status: '',
      searchQuery: '',
    },
  }),
  
  getFilteredRooms: () => {
    const { rooms, filters } = get()
    return rooms.filter((room) => {
      if (filters.floor && room.floor !== filters.floor) return false
      if (filters.status && room.status !== filters.status) return false
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase()
        return room.name.toLowerCase().includes(query)
      }
      return true
    })
  },
  
  getRoomById: (id) => {
    const { rooms } = get()
    return rooms.find((r) => r.id === id)
  },
  
  getRoomsByFloor: (floor) => {
    const { rooms } = get()
    return rooms.filter((r) => r.floor === floor)
  },
  
  addRoom: (room) => set((state) => ({
    rooms: [...state.rooms, {
      ...room,
      id: Date.now().toString(),
      equipment: room.equipment || [],
      status: room.status || 'available',
      capacity: room.capacity || 1,
      createdAt: new Date().toISOString(),
    }],
  })),
  
  updateRoom: (id, updates) => set((state) => ({
    rooms: state.rooms.map((r) =>
      r.id === id ? { ...r, ...updates } : r
    ),
  })),
  
  deleteRoom: (id) => set((state) => ({
    rooms: state.rooms.filter((r) => r.id !== id),
  })),
  
  addEquipment: (roomId, equipment) => set((state) => ({
    rooms: state.rooms.map((r) =>
      r.id === roomId
        ? {
            ...r,
            equipment: [
              ...(r.equipment || []),
              {
                ...equipment,
                id: Date.now().toString(),
                addedAt: new Date().toISOString(),
              },
            ],
          }
        : r
    ),
  })),
  
  removeEquipment: (roomId, equipmentId) => set((state) => ({
    rooms: state.rooms.map((r) =>
      r.id === roomId
        ? {
            ...r,
            equipment: (r.equipment || []).filter((e) => e.id !== equipmentId),
          }
        : r
    ),
  })),
  
  getAvailableRooms: () => {
    const { rooms } = get()
    return rooms.filter((r) => r.status === 'available')
  },
  
  getRoomStatus: (roomId) => {
    const room = get().getRoomById(roomId)
    return room?.status || 'unknown'
  },
}))

export default useRoomStore

