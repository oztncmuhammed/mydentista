import { useMemo } from 'react'
import { Calendar, Clock, CheckCircle2 } from 'lucide-react'
import { StatCard } from './StatCard'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import useAppointmentStore from '../../store/appointmentStore'
import { formatDate, formatTime } from '../../utils/format'
import { APPOINTMENT_STATUS_LABELS } from '../../utils/constants'

export const AssistantDashboard = () => {
  const { appointments } = useAppointmentStore()

  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0]
    const todayAppointments = appointments.filter((apt) => apt.date === today)
    const upcomingAppointments = appointments.filter(
      (apt) => apt.date >= today && apt.status !== 'completed' && apt.status !== 'cancelled'
    )
    const completedAppointments = appointments.filter(
      (apt) => apt.status === 'completed'
    )

    return {
      todayAppointments: todayAppointments.length,
      upcomingAppointments: upcomingAppointments.length,
      completedAppointments: completedAppointments.length,
    }
  }, [appointments])

  const todayAppointments = useMemo(() => {
    const today = new Date().toISOString().split('T')[0]
    return appointments
      .filter((apt) => apt.date === today)
      .sort((a, b) => a.startTime.localeCompare(b.startTime))
  }, [appointments])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Asistan Paneli</h1>
        <p className="text-muted-foreground">
          Randevu takibi ve görüntüleme
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          title="Bugünkü Randevular"
          value={stats.todayAppointments}
          icon={Calendar}
        />
        <StatCard
          title="Yaklaşan Randevular"
          value={stats.upcomingAppointments}
          icon={Clock}
        />
        <StatCard
          title="Tamamlanan"
          value={stats.completedAppointments}
          icon={CheckCircle2}
        />
      </div>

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
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <Calendar className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-medium">{apt.patientName}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatTime(apt.startTime)} - {formatTime(apt.endTime)}
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 ml-13">
                      <p className="text-sm text-muted-foreground">
                        {apt.dentistName} • {apt.roomName}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-3 py-1 text-sm font-medium rounded-full bg-primary/10 text-primary">
                      {APPOINTMENT_STATUS_LABELS[apt.status]}
                    </span>
                    <p className="text-xs text-muted-foreground mt-2">
                      {apt.type}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

