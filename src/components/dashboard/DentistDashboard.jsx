import { useMemo } from 'react'
import { Calendar, Users, Clock, CheckCircle2, Activity, DollarSign, FileText, TrendingUp } from 'lucide-react'
import { StatCard } from './StatCard'
import { DentistRecentAppointments } from './DentistRecentAppointments'
import { DentistPerformanceChart } from './DentistPerformanceChart'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import useAppointmentStore from '../../store/appointmentStore'
import useTreatmentStore from '../../store/treatmentStore'
import usePatientStore from '../../store/patientStore'
import useAuthStore from '../../store/authStore'
import { formatDate, formatCurrency } from '../../utils/format'
import { APPOINTMENT_STATUS_LABELS } from '../../utils/constants'

export const DentistDashboard = () => {
  const { appointments } = useAppointmentStore()
  const { getTreatmentStats, getTreatmentsByDentist } = useTreatmentStore()
  const { patients } = usePatientStore()
  const { user } = useAuthStore()

  const dentistId = user?.id || '1'
  const today = new Date()
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)
  const monthStartStr = monthStart.toISOString().split('T')[0]
  const todayStr = today.toISOString().split('T')[0]

  const stats = useMemo(() => {
    const todayDate = new Date().toISOString().split('T')[0]
    // Filter appointments by dentist name (since we match by name in mock data)
    const myAppointments = appointments.filter((apt) => 
      apt.dentistName?.toLowerCase().includes(user?.name?.toLowerCase() || '')
    )
    const todayAppointments = myAppointments.filter((apt) => apt.date === todayDate)
    const upcomingAppointments = myAppointments.filter(
      (apt) => apt.date >= todayDate && apt.status !== 'completed' && apt.status !== 'cancelled'
    )
    const completedAppointments = myAppointments.filter(
      (apt) => apt.status === 'completed'
    )

    // Get my patients (patients who have appointments with me)
    const myPatientIds = new Set(myAppointments.map((apt) => apt.patientId))
    const myPatients = patients.filter((p) => myPatientIds.has(p.id))

    // Get treatment stats
    const treatmentStats = getTreatmentStats(dentistId, monthStartStr, todayStr)
    const myTreatments = getTreatmentsByDentist(dentistId)

    return {
      todayAppointments: todayAppointments.length,
      upcomingAppointments: upcomingAppointments.length,
      completedAppointments: completedAppointments.length,
      totalAppointments: myAppointments.length,
      myPatients: myPatients.length,
      monthlyTreatments: treatmentStats.total,
      completedTreatments: treatmentStats.completed,
      monthlyRevenue: treatmentStats.totalRevenue,
    }
  }, [appointments, user, patients, dentistId, monthStartStr, todayStr, getTreatmentStats, getTreatmentsByDentist])

  const todayAppointments = useMemo(() => {
    const todayDate = new Date().toISOString().split('T')[0]
    return appointments
      .filter((apt) => 
        apt.dentistName?.toLowerCase().includes(user?.name?.toLowerCase() || '') && 
        apt.date === todayDate
      )
      .sort((a, b) => a.startTime.localeCompare(b.startTime))
  }, [appointments, user])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Diş Hekimi Paneli</h1>
        <p className="text-muted-foreground">
          Hoş geldiniz, {user?.name}. Bugünkü randevularınız ve performans istatistikleriniz
        </p>
      </div>

      {/* Main Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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
          title="Tamamlanan Randevular"
          value={stats.completedAppointments}
          icon={CheckCircle2}
        />
        <StatCard
          title="Toplam Randevu"
          value={stats.totalAppointments}
          icon={Users}
        />
      </div>

      {/* Secondary Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Hastalarım"
          value={stats.myPatients}
          icon={Users}
        />
        <StatCard
          title="Bu Ay Tedaviler"
          value={stats.monthlyTreatments}
          icon={Activity}
        />
        <StatCard
          title="Tamamlanan Tedaviler"
          value={stats.completedTreatments}
          icon={CheckCircle2}
        />
        <StatCard
          title="Bu Ay Gelir"
          value={formatCurrency(stats.monthlyRevenue)}
          icon={DollarSign}
        />
      </div>

      {/* Today's Appointments and Recent Appointments */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Bugünkü Randevularım</CardTitle>
          </CardHeader>
          <CardContent>
            {todayAppointments.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">
                Bugün randevunuz bulunmamaktadır
              </p>
            ) : (
              <div className="space-y-3">
                {todayAppointments.map((apt) => (
                  <div
                    key={apt.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex-1">
                      <p className="font-medium">{apt.patientName}</p>
                      <p className="text-sm text-muted-foreground">
                        {apt.startTime} - {apt.endTime} • {apt.roomName}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {apt.type}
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

        <DentistRecentAppointments />
      </div>

      {/* Performance Charts */}
      <DentistPerformanceChart />
    </div>
  )
}

