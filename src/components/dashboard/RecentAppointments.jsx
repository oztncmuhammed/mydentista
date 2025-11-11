import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { formatDateTime } from '../../utils/format'
import { APPOINTMENT_TYPE_LABELS, APPOINTMENT_STATUS_LABELS } from '../../utils/constants'
import useAppointmentStore from '../../store/appointmentStore'
import { useMemo } from 'react'

export const RecentAppointments = () => {
  const { appointments } = useAppointmentStore()
  
  const recentAppointments = useMemo(() => {
    return appointments
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5)
  }, [appointments])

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
        <CardTitle>Son Randevular</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentAppointments.map((appointment) => (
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
                  {appointment.dentistName} • {APPOINTMENT_TYPE_LABELS[appointment.type]}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {appointment.date} {appointment.startTime} - {appointment.endTime}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

