import { useMemo } from 'react'
import { Calendar, Users, Clock, XCircle } from 'lucide-react'
import { StatCard } from './StatCard'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import useAppointmentStore from '../../store/appointmentStore'
import { formatDate, formatTime } from '../../utils/format'
import { APPOINTMENT_STATUS_LABELS } from '../../utils/constants'

export const ReceptionistDashboard = () => {
  const { appointments } = useAppointmentStore()

  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0]
    const todayAppointments = appointments.filter((apt) => apt.date === today)
    const pendingAppointments = appointments.filter(
      (apt) => apt.status === 'scheduled' || apt.status === 'confirmed'
    )
    const completedAppointments = appointments.filter(
      (apt) => apt.status === 'completed'
    )
    const cancelledAppointments = appointments.filter(
      (apt) => apt.status === 'cancelled'
    )

    return {
      todayAppointments: todayAppointments.length,
      pendingAppointments: pendingAppointments.length,
      completedAppointments: completedAppointments.length,
      cancelledAppointments: cancelledAppointments.length,
    }
  }, [appointments])

  const todayAppointments = useMemo(() => {
    const today = new Date().toISOString().split('T')[0]
    return appointments
      .filter((apt) => apt.date === today)
      .sort((a, b) => a.startTime.localeCompare(b.startTime))
      .slice(0, 5)
  }, [appointments])

  const upcomingAppointments = useMemo(() => {
    const today = new Date().toISOString().split('T')[0]
    return appointments
      .filter((apt) => apt.date >= today && (apt.status === 'scheduled' || apt.status === 'confirmed'))
      .sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date)
        return a.startTime.localeCompare(b.startTime)
      })
      .slice(0, 5)
  }, [appointments])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Resepsiyon Paneli</h1>
        <p className="text-muted-foreground">
          Günlük randevu yönetimi ve hasta takibi
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Bugünkü Randevular"
          value={stats.todayAppointments}
          icon={Calendar}
        />
        <StatCard
          title="Bekleyen Randevular"
          value={stats.pendingAppointments}
          icon={Clock}
        />
        <StatCard
          title="Tamamlanan"
          value={stats.completedAppointments}
          icon={Users}
        />
        <StatCard
          title="İptal Edilen"
          value={stats.cancelledAppointments}
          icon={XCircle}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Bugünkü Randevular</CardTitle>
          </CardHeader>
          <CardContent>
            {todayAppointments.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">
                Bugün randevu bulunmamaktadır
              </p>
            ) : (
              <div className="space-y-3">
                {todayAppointments.map((apt) => (
                  <div
                    key={apt.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{apt.patientName}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatTime(apt.startTime)} - {formatTime(apt.endTime)} • {apt.dentistName}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {apt.roomName}
                      </p>
                    </div>
                    <span className="text-sm font-medium text-primary">
                      {APPOINTMENT_STATUS_LABELS[apt.status]}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Yaklaşan Randevular</CardTitle>
          </CardHeader>
          <CardContent>
            {upcomingAppointments.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">
                Yaklaşan randevu bulunmamaktadır
              </p>
            ) : (
              <div className="space-y-3">
                {upcomingAppointments.map((apt) => (
                  <div
                    key={apt.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{apt.patientName}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(apt.date)} • {formatTime(apt.startTime)}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {apt.dentistName} • {apt.roomName}
                      </p>
                    </div>
                    <span className="text-sm font-medium text-primary">
                      {APPOINTMENT_STATUS_LABELS[apt.status]}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

