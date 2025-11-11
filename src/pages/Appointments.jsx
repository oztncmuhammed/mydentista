import { useState } from 'react'
import { Plus, Calendar as CalendarIcon, List, Filter } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table'
import { Badge } from '../components/ui/Badge'
import { AppointmentForm } from '../components/appointments/AppointmentForm'
import { AppointmentCalendar } from '../components/appointments/AppointmentCalendar'
import useAppointmentStore from '../store/appointmentStore'
import usePatientStore from '../store/patientStore'
import useAuthStore from '../store/authStore'
import { mockDentists, mockRooms } from '../utils/mockData'
import { APPOINTMENT_TYPE_LABELS, APPOINTMENT_STATUS_LABELS, APPOINTMENT_TYPES, APPOINTMENT_STATUS, USER_ROLES } from '../utils/constants'
import { formatDate, formatTime } from '../utils/format'
import { toast } from 'react-toastify'

export const Appointments = () => {
  const [view, setView] = useState('calendar')
  const [showForm, setShowForm] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [selectedDate, setSelectedDate] = useState(null)
  const { user, hasRole } = useAuthStore()
  
  // Role-based permissions
  // Resepsiyonist: Tüm CRUD işlemleri (create, edit, delete)
  // Diş Hekimi: Tüm CRUD işlemleri
  // Asistan: Sadece görüntüleme (read-only)
  // Admin: Tüm işlemler
  const canCreate = hasRole(USER_ROLES.ADMIN) || hasRole(USER_ROLES.RECEPTIONIST) || hasRole(USER_ROLES.DENTIST)
  const canEdit = hasRole(USER_ROLES.ADMIN) || hasRole(USER_ROLES.RECEPTIONIST) || hasRole(USER_ROLES.DENTIST)
  const canDelete = hasRole(USER_ROLES.ADMIN) || hasRole(USER_ROLES.RECEPTIONIST) || hasRole(USER_ROLES.DENTIST)
  const canView = hasRole(USER_ROLES.ADMIN) || hasRole(USER_ROLES.DENTIST) || hasRole(USER_ROLES.RECEPTIONIST) || hasRole(USER_ROLES.ASSISTANT)

  const {
    getFilteredAppointments,
    filters,
    setFilters,
    resetFilters,
    deleteAppointment,
  } = useAppointmentStore()

  const appointments = getFilteredAppointments()

  const handleEventClick = (appointment) => {
    setSelectedAppointment(appointment)
    setShowForm(true)
  }

  const handleDateClick = (dateStr) => {
    setSelectedDate(dateStr)
    setShowForm(true)
  }

  const handleDelete = (id) => {
    if (window.confirm('Bu randevuyu silmek istediğinize emin misiniz?')) {
      deleteAppointment(id)
      toast.success('Randevu silindi')
    }
  }

  const getStatusVariant = (status) => {
    switch (status) {
      case 'confirmed':
        return 'default'
      case 'in-progress':
        return 'secondary'
      case 'completed':
        return 'outline'
      case 'cancelled':
        return 'destructive'
      default:
        return 'outline'
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Randevular</h1>
          <p className="text-muted-foreground">Randevu yönetimi ve takvimi</p>
        </div>
        {canCreate && (
          <Button onClick={() => {
            setSelectedAppointment(null)
            setSelectedDate(null)
            setShowForm(true)
          }}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Randevu
          </Button>
        )}
      </div>

      {showForm && (
        <AppointmentForm
          appointment={selectedAppointment}
          initialDate={selectedDate}
          onClose={() => {
            setShowForm(false)
            setSelectedAppointment(null)
            setSelectedDate(null)
          }}
          onSuccess={() => {
            setShowForm(false)
            setSelectedAppointment(null)
            setSelectedDate(null)
          }}
        />
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Filtreler</CardTitle>
            <div className="flex gap-2">
              <Button
                variant={view === 'calendar' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setView('calendar')}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                Takvim
              </Button>
              <Button
                variant={view === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setView('list')}
              >
                <List className="mr-2 h-4 w-4" />
                Liste
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
            <div>
              <Select
                value={filters.dentistId}
                onChange={(e) => setFilters({ dentistId: e.target.value })}
              >
                <option value="">Tüm Diş Hekimleri</option>
                {mockDentists.map((dentist) => (
                  <option key={dentist.id} value={dentist.id}>
                    {dentist.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Select
                value={filters.roomId}
                onChange={(e) => setFilters({ roomId: e.target.value })}
              >
                <option value="">Tüm Odalar</option>
                {mockRooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Input
                type="date"
                value={filters.date}
                onChange={(e) => setFilters({ date: e.target.value })}
                placeholder="Tarih"
              />
            </div>
            <div>
              <Select
                value={filters.type}
                onChange={(e) => setFilters({ type: e.target.value })}
              >
                <option value="">Tüm Tipler</option>
                {Object.entries(APPOINTMENT_TYPE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Select
                value={filters.status}
                onChange={(e) => setFilters({ status: e.target.value })}
              >
                <option value="">Tüm Durumlar</option>
                {Object.entries(APPOINTMENT_STATUS_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div className="mt-4">
            <Button variant="outline" size="sm" onClick={resetFilters}>
              <Filter className="mr-2 h-4 w-4" />
              Filtreleri Temizle
            </Button>
          </div>
        </CardContent>
      </Card>

      {view === 'calendar' ? (
        <AppointmentCalendar
          onEventClick={handleEventClick}
          onDateClick={handleDateClick}
        />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Randevu Listesi ({appointments.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Hasta</TableHead>
                  <TableHead>Diş Hekimi</TableHead>
                  <TableHead>Oda</TableHead>
                  <TableHead>Tarih</TableHead>
                  <TableHead>Saat</TableHead>
                  <TableHead>Tip</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead>İşlemler</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {appointments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-muted-foreground">
                      Randevu bulunamadı
                    </TableCell>
                  </TableRow>
                ) : (
                  appointments.map((appointment) => (
                    <TableRow key={appointment.id}>
                      <TableCell className="font-medium">
                        {appointment.patientName}
                      </TableCell>
                      <TableCell>{appointment.dentistName}</TableCell>
                      <TableCell>{appointment.roomName}</TableCell>
                      <TableCell>{formatDate(appointment.date)}</TableCell>
                      <TableCell>
                        {formatTime(appointment.startTime)} - {formatTime(appointment.endTime)}
                      </TableCell>
                      <TableCell>
                        {APPOINTMENT_TYPE_LABELS[appointment.type]}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusVariant(appointment.status)}>
                          {APPOINTMENT_STATUS_LABELS[appointment.status]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          {canEdit && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEventClick(appointment)}
                            >
                              Düzenle
                            </Button>
                          )}
                          {canDelete && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(appointment.id)}
                            >
                              Sil
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

