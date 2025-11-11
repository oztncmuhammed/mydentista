import { useState } from 'react'
import { Plus, Search, Edit, Trash2, Building2, MapPin, Wrench, CheckCircle, XCircle } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import useRoomStore from '../store/roomStore'
import useAppointmentStore from '../store/appointmentStore'
import { toast } from 'react-toastify'
import { RoomForm } from '../components/rooms/RoomForm'

const STATUS_LABELS = {
  available: 'Müsait',
  occupied: 'Dolu',
  maintenance: 'Bakımda',
  unavailable: 'Kullanılamaz',
}

const STATUS_COLORS = {
  available: 'default',
  occupied: 'secondary',
  maintenance: 'destructive',
  unavailable: 'outline',
}

export const Rooms = () => {
  const [showForm, setShowForm] = useState(false)
  const [selectedRoom, setSelectedRoom] = useState(null)
  const { getFilteredRooms, setFilters, filters, deleteRoom, getAvailableRooms, getRoomsByFloor } = useRoomStore()
  const { appointments } = useAppointmentStore()
  const rooms = getFilteredRooms()
  const availableRooms = getAvailableRooms()

  // Update room status based on appointments
  const getRoomStatus = (roomId) => {
    const today = new Date().toISOString().split('T')[0]
    const roomAppointments = appointments.filter(
      (apt) => apt.roomId === roomId && apt.date === today && apt.status !== 'cancelled'
    )
    if (roomAppointments.length > 0) {
      return 'occupied'
    }
    return 'available'
  }

  const handleEdit = (room) => {
    setSelectedRoom(room)
    setShowForm(true)
  }

  const handleDelete = (id) => {
    if (window.confirm('Bu odayı silmek istediğinize emin misiniz?')) {
      deleteRoom(id)
      toast.success('Oda silindi')
    }
  }

  const handleAdd = () => {
    setSelectedRoom(null)
    setShowForm(true)
  }

  const floors = [...new Set(rooms.map((r) => r.floor))].sort()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Oda Yönetimi</h1>
          <p className="text-muted-foreground">Muayene odaları ve ekipman yönetimi</p>
        </div>
        <Button onClick={handleAdd}>
          <Plus className="mr-2 h-4 w-4" />
          Yeni Oda
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Oda</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{rooms.length}</div>
            <p className="text-xs text-muted-foreground">Toplam muayene odası</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Müsait Odalar</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{availableRooms.length}</div>
            <p className="text-xs text-muted-foreground">Şu an müsait odalar</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Dolu Odalar</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {rooms.filter((r) => getRoomStatus(r.id) === 'occupied').length}
            </div>
            <p className="text-xs text-muted-foreground">Şu an dolu odalar</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Kat Sayısı</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{floors.length}</div>
            <p className="text-xs text-muted-foreground">Toplam kat sayısı</p>
          </CardContent>
        </Card>
      </div>

      {showForm && (
        <RoomForm
          room={selectedRoom}
          onClose={() => {
            setShowForm(false)
            setSelectedRoom(null)
          }}
          onSuccess={() => {
            setShowForm(false)
            setSelectedRoom(null)
            toast.success(selectedRoom ? 'Oda güncellendi' : 'Oda eklendi')
          }}
        />
      )}

      {/* Rooms by Floor */}
      {floors.map((floor) => {
        const floorRooms = getRoomsByFloor(floor).filter((r) =>
          filters.searchQuery
            ? r.name.toLowerCase().includes(filters.searchQuery.toLowerCase())
            : true
        )
        
        if (floorRooms.length === 0) return null

        return (
          <Card key={floor}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  {floor}. Kat
                </CardTitle>
                <div className="flex gap-2">
                  <div className="relative w-64">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      type="search"
                      placeholder="Oda ara..."
                      value={filters.searchQuery}
                      onChange={(e) => setFilters({ searchQuery: e.target.value })}
                      className="pl-10"
                    />
                  </div>
                  <Select
                    value={filters.status}
                    onChange={(e) => setFilters({ status: e.target.value })}
                  >
                    <option value="">Tüm Durumlar</option>
                    {Object.entries(STATUS_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {floorRooms.map((room) => {
                  const currentStatus = getRoomStatus(room.id)
                  return (
                    <Card key={room.id} className="relative">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">{room.name}</CardTitle>
                          <Badge variant={STATUS_COLORS[currentStatus]}>
                            {STATUS_LABELS[currentStatus]}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <MapPin className="h-4 w-4" />
                            <span>{room.floor}. Kat</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Building2 className="h-4 w-4" />
                            <span>Kapasite: {room.capacity || 1}</span>
                          </div>
                          {room.equipment && room.equipment.length > 0 && (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Wrench className="h-4 w-4" />
                              <span>Ekipman: {room.equipment.length}</span>
                            </div>
                          )}
                          {room.notes && (
                            <p className="text-sm text-muted-foreground">{room.notes}</p>
                          )}
                          <div className="flex items-center gap-2 pt-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEdit(room)}
                            >
                              <Edit className="h-4 w-4 mr-1" />
                              Düzenle
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDelete(room.id)}
                            >
                              <Trash2 className="h-4 w-4 mr-1 text-destructive" />
                              Sil
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

