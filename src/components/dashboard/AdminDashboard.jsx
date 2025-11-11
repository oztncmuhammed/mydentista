import { useMemo } from 'react'
import { Calendar, Users, DollarSign, Activity, Building2, UserCheck, TrendingUp, Clock, CheckCircle2 } from 'lucide-react'
import { StatCard } from './StatCard'
import { AppointmentChart } from './AppointmentChart'
import { DentistPerformance } from './DentistPerformance'
import { RecentAppointments } from './RecentAppointments'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import useAppointmentStore from '../../store/appointmentStore'
import usePatientStore from '../../store/patientStore'
import useStaffStore from '../../store/staffStore'
import useFinancialStore from '../../store/financialStore'
import useRoomStore from '../../store/roomStore'
import { formatCurrency } from '../../utils/format'

export const AdminDashboard = () => {
  const { appointments } = useAppointmentStore()
  const { patients } = usePatientStore()
  const { getActiveStaffCount, getStaffCountByRole } = useStaffStore()
  const { getTotalIncome, getTotalExpense, getNetProfit } = useFinancialStore()
  const { getAvailableRooms, rooms } = useRoomStore()

  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0]
    const monthStart = new Date()
    monthStart.setDate(1)
    monthStart.setHours(0, 0, 0, 0)
    const monthStartStr = monthStart.toISOString().split('T')[0]
    const todayStr = new Date().toISOString().split('T')[0]

    const todayAppointments = appointments.filter((apt) => apt.date === today)
    const completedAppointments = appointments.filter(
      (apt) => apt.status === 'completed'
    )
    const pendingAppointments = appointments.filter(
      (apt) => apt.status === 'scheduled' || apt.status === 'confirmed'
    )
    const monthlyIncome = getTotalIncome(monthStartStr, todayStr)
    const monthlyExpense = getTotalExpense(monthStartStr, todayStr)
    const monthlyProfit = getNetProfit(monthStartStr, todayStr)
    const activeStaffCount = getActiveStaffCount()
    const staffCountByRole = getStaffCountByRole()
    const availableRooms = getAvailableRooms()

    return {
      todayAppointments: todayAppointments.length,
      totalPatients: patients.length,
      monthlyIncome,
      monthlyExpense,
      monthlyProfit,
      totalTreatments: completedAppointments.length,
      pendingAppointments: pendingAppointments.length,
      activeStaffCount,
      dentistCount: staffCountByRole.dentist || 0,
      availableRoomsCount: availableRooms.length,
      totalRooms: rooms.length,
    }
  }, [appointments, patients, getTotalIncome, getTotalExpense, getNetProfit, getActiveStaffCount, getStaffCountByRole, getAvailableRooms, rooms])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Yönetici Paneli</h1>
        <p className="text-muted-foreground">
          Genel bakış ve sistem yönetimi
        </p>
      </div>

      {/* Main Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Bugünkü Randevular"
          value={stats.todayAppointments}
          icon={Calendar}
          trend={{ value: 12, positive: true, label: 'geçen haftaya göre' }}
        />
        <StatCard
          title="Toplam Hasta"
          value={stats.totalPatients}
          icon={Users}
          trend={{ value: 8, positive: true, label: 'bu ay' }}
        />
        <StatCard
          title="Bu Ay Gelir"
          value={formatCurrency(stats.monthlyIncome)}
          icon={DollarSign}
          trend={{ value: 15, positive: true, label: 'geçen aya göre' }}
        />
        <StatCard
          title="Tamamlanan Tedaviler"
          value={stats.totalTreatments}
          icon={Activity}
          trend={{ value: 5, positive: true, label: 'bu hafta' }}
        />
      </div>

      {/* Secondary Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Bekleyen Randevular"
          value={stats.pendingAppointments}
          icon={Clock}
        />
        <StatCard
          title="Aktif Personel"
          value={stats.activeStaffCount}
          icon={UserCheck}
        />
        <StatCard
          title="Diş Hekimleri"
          value={stats.dentistCount}
          icon={Users}
        />
        <StatCard
          title="Müsait Odalar"
          value={`${stats.availableRoomsCount}/${stats.totalRooms}`}
          icon={Building2}
        />
      </div>

      {/* Financial Summary */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bu Ay Gelir</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(stats.monthlyIncome)}</div>
            <p className="text-xs text-muted-foreground">Bu ay toplam gelir</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bu Ay Gider</CardTitle>
            <TrendingUp className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{formatCurrency(stats.monthlyExpense)}</div>
            <p className="text-xs text-muted-foreground">Bu ay toplam gider</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Kar</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${stats.monthlyProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatCurrency(stats.monthlyProfit)}
            </div>
            <p className="text-xs text-muted-foreground">Bu ay net kar/zarar</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-4">
          <AppointmentChart />
        </div>
        <div className="col-span-3">
          <RecentAppointments />
        </div>
      </div>

      {/* Performance Charts */}
      <div className="grid gap-4 md:grid-cols-1">
        <DentistPerformance />
      </div>
    </div>
  )
}

