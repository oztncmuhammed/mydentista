import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { APPOINTMENT_TYPE_LABELS, APPOINTMENT_STATUS_LABELS } from '../../utils/constants'
import useAppointmentStore from '../../store/appointmentStore'
import useAuthStore from '../../store/authStore'
import { useMemo } from 'react'

export const DentistRecentAppointments = () => {
  const { appointments } = useAppointmentStore()
  const { user } = useAuthStore()
  
  const recentAppointments = useMemo(() => {
    const myAppointments = appointments.filter((apt) => 
      apt.dentistName?.toLowerCase().includes(user?.name?.toLowerCase() || '')
    )
    return myAppointments
      .sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date))
      .slice(0, 5)
  }, [appointments, user])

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
    <Card>
      <CardHeader>
        <CardTitle>Son Randevularım</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentAppointments.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">
              Randevu bulunamadı
            </p>
          ) : (
            recentAppointments.map((appointment) => (
              <div
                key={appointment.id}
                className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{appointment.patientName}</p>
                    <Badge variant={getStatusVariant(appointment.status)}>
                      {APPOINTMENT_STATUS_LABELS[appointment.status]}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {APPOINTMENT_TYPE_LABELS[appointment.type]} • {appointment.roomName}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {appointment.date} {appointment.startTime} - {appointment.endTime}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}

