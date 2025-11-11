import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Label } from '../ui/Label'
import { Select } from '../ui/Select'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import useAppointmentStore from '../../store/appointmentStore'
import usePatientStore from '../../store/patientStore'
import useAuthStore from '../../store/authStore'
import { mockDentists, mockRooms } from '../../utils/mockData'
import { APPOINTMENT_TYPES, APPOINTMENT_TYPE_LABELS, APPOINTMENT_STATUS } from '../../utils/constants'
import { toast } from 'react-toastify'

const appointmentSchema = z.object({
  patientId: z.string().min(1, 'Hasta seçilmelidir'),
  dentistId: z.string().min(1, 'Diş hekimi seçilmelidir'),
  roomId: z.string().min(1, 'Oda seçilmelidir'),
  type: z.string().min(1, 'Randevu tipi seçilmelidir'),
  date: z.string().min(1, 'Tarih seçilmelidir'),
  startTime: z.string().min(1, 'Başlangıç saati seçilmelidir'),
  endTime: z.string().min(1, 'Bitiş saati seçilmelidir'),
  notes: z.string().optional(),
})

export const AppointmentForm = ({ appointment, onClose, onSuccess, initialDate }) => {
  const { addAppointment, updateAppointment, checkOverlap } = useAppointmentStore()
  const { patients } = usePatientStore()
  const { user } = useAuthStore()
  const [selectedPatient, setSelectedPatient] = useState(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm({
    resolver: zodResolver(appointmentSchema),
    defaultValues: appointment || {
      patientId: '',
      dentistId: '',
      roomId: '',
      type: '',
      date: initialDate || '',
      startTime: '',
      endTime: '',
      notes: '',
      status: APPOINTMENT_STATUS.SCHEDULED,
    },
  })

  const watchedDate = watch('date')
  const watchedStartTime = watch('startTime')
  const watchedEndTime = watch('endTime')
  const watchedDentistId = watch('dentistId')
  const watchedRoomId = watch('roomId')

  useEffect(() => {
    if (appointment?.patientId) {
      const patient = patients.find((p) => p.id === appointment.patientId)
      setSelectedPatient(patient)
    }
  }, [appointment, patients])

  useEffect(() => {
    if (initialDate) {
      setValue('date', initialDate)
    }
  }, [initialDate, setValue])

  const onSubmit = (data) => {
    const patient = patients.find((p) => p.id === data.patientId)
    const dentist = mockDentists.find((d) => d.id === data.dentistId)
    const room = mockRooms.find((r) => r.id === data.roomId)

    if (!patient || !dentist || !room) {
      toast.error('Geçersiz veri seçildi')
      return
    }

    // Check for overlap
    const hasOverlap = checkOverlap(
      data.dentistId,
      data.roomId,
      data.date,
      data.startTime,
      data.endTime,
      appointment?.id
    )

    if (hasOverlap) {
      toast.error('Bu saatte başka bir randevu bulunmaktadır')
      return
    }

    const appointmentData = {
      ...data,
      patientName: patient.name,
      dentistName: dentist.name,
      roomName: room.name,
      status: appointment?.status || APPOINTMENT_STATUS.SCHEDULED,
      createdById: user?.id || null,
      createdByName: user?.name || null,
    }

    if (appointment) {
      updateAppointment(appointment.id, appointmentData)
      toast.success('Randevu güncellendi')
    } else {
      addAppointment(appointmentData)
      toast.success('Randevu oluşturuldu')
    }

    onSuccess?.()
    onClose()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{appointment ? 'Randevu Düzenle' : 'Yeni Randevu'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="patientId">Hasta *</Label>
            <Select id="patientId" {...register('patientId')}>
              <option value="">Hasta seçin</option>
              {patients.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.name} - {patient.phone}
                </option>
              ))}
            </Select>
            {errors.patientId && (
              <p className="text-sm text-destructive">{errors.patientId.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dentistId">Diş Hekimi *</Label>
              <Select id="dentistId" {...register('dentistId')}>
                <option value="">Diş hekimi seçin</option>
                {mockDentists.map((dentist) => (
                  <option key={dentist.id} value={dentist.id}>
                    {dentist.name}
                  </option>
                ))}
              </Select>
              {errors.dentistId && (
                <p className="text-sm text-destructive">{errors.dentistId.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="roomId">Oda *</Label>
              <Select id="roomId" {...register('roomId')}>
                <option value="">Oda seçin</option>
                {mockRooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.name}
                  </option>
                ))}
              </Select>
              {errors.roomId && (
                <p className="text-sm text-destructive">{errors.roomId.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Randevu Tipi *</Label>
            <Select id="type" {...register('type')}>
              <option value="">Tip seçin</option>
              {Object.entries(APPOINTMENT_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
            {errors.type && (
              <p className="text-sm text-destructive">{errors.type.message}</p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Tarih *</Label>
              <Input id="date" type="date" {...register('date')} />
              {errors.date && (
                <p className="text-sm text-destructive">{errors.date.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="startTime">Başlangıç Saati *</Label>
              <Input id="startTime" type="time" {...register('startTime')} />
              {errors.startTime && (
                <p className="text-sm text-destructive">{errors.startTime.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="endTime">Bitiş Saati *</Label>
              <Input id="endTime" type="time" {...register('endTime')} />
              {errors.endTime && (
                <p className="text-sm text-destructive">{errors.endTime.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notlar</Label>
            <textarea
              id="notes"
              {...register('notes')}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Randevu notları..."
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              İptal
            </Button>
            <Button type="submit">Kaydet</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

