import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Select } from '../components/ui/Select'
import { Button } from '../components/ui/Button'
import { Download, Calendar, TrendingUp, Users, DollarSign } from 'lucide-react'
import useAuthStore from '../store/authStore'
import { USER_ROLES, APPOINTMENT_STATUS_LABELS, APPOINTMENT_TYPE_LABELS } from '../utils/constants'
import useAppointmentStore from '../store/appointmentStore'
import usePatientStore from '../store/patientStore'
import { formatDate, formatTime, formatCurrency } from '../utils/format'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

export const Reports = () => {
  const { user, hasRole } = useAuthStore()
  const { appointments } = useAppointmentStore()
  const { patients } = usePatientStore()
  const [reportType, setReportType] = useState('weekly')
  const [dateRange, setDateRange] = useState('week')

  // Role-based permissions
  const isAdmin = hasRole(USER_ROLES.ADMIN)
  const isDentist = hasRole(USER_ROLES.DENTIST)
  const isReceptionist = hasRole(USER_ROLES.RECEPTIONIST)

  // Calculate statistics based on role
  const getAppointmentsForRole = () => {
    if (isAdmin || isReceptionist) {
      return appointments
    } else if (isDentist) {
      // Dentist sees only their appointments
      return appointments.filter(apt => apt.dentistName === user?.name)
    }
    return []
  }

  const roleAppointments = getAppointmentsForRole()

  // Weekly revenue calculation
  const getWeeklyRevenue = () => {
    const today = new Date()
    const weekStart = new Date(today)
    weekStart.setDate(today.getDate() - today.getDay())
    weekStart.setHours(0, 0, 0, 0)

    const weekAppointments = roleAppointments.filter(apt => {
      const aptDate = new Date(apt.date)
      return aptDate >= weekStart && apt.status === 'completed'
    })

    // Mock revenue calculation (in real app, this would come from treatment prices)
    return weekAppointments.length * 500 // Example: 500 TL per appointment
  }

  // Weekly patient count
  const getWeeklyPatientCount = () => {
    const today = new Date()
    const weekStart = new Date(today)
    weekStart.setDate(today.getDate() - today.getDay())
    weekStart.setHours(0, 0, 0, 0)

    const weekAppointments = roleAppointments.filter(apt => {
      const aptDate = new Date(apt.date)
      return aptDate >= weekStart
    })

    const uniquePatients = new Set(weekAppointments.map(apt => apt.patientId))
    return uniquePatients.size
  }

  // Monthly appointment count for receptionist
  const getMonthlyAppointmentCount = () => {
    if (!isReceptionist || !user?.id) return 0

    const today = new Date()
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)
    monthStart.setHours(0, 0, 0, 0)

    // Filter appointments created by this receptionist in the current month
    const monthlyAppointments = appointments.filter(apt => {
      if (apt.createdById !== user.id) return false
      
      const createdDate = new Date(apt.createdAt || apt.date)
      return createdDate >= monthStart
    })

    return monthlyAppointments.length
  }

  // Chart data for appointments trend
  const getAppointmentsChartData = () => {
    const days = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']
    const today = new Date()
    const weekStart = new Date(today)
    weekStart.setDate(today.getDate() - today.getDay())
    weekStart.setHours(0, 0, 0, 0)

    return days.map((day, index) => {
      const dayDate = new Date(weekStart)
      dayDate.setDate(weekStart.getDate() + index)
      const dayStr = dayDate.toISOString().split('T')[0]

      const dayAppointments = roleAppointments.filter(apt => apt.date === dayStr)
      return {
        day,
        Randevular: dayAppointments.length,
        Tamamlanan: dayAppointments.filter(apt => apt.status === 'completed').length,
      }
    })
  }

  // Chart data for dentist performance (only for admin)
  const getDentistPerformanceData = () => {
    if (!isAdmin) return []

    const dentistStats = {}
    appointments.forEach(apt => {
      if (apt.status === 'completed') {
        if (!dentistStats[apt.dentistName]) {
          dentistStats[apt.dentistName] = 0
        }
        dentistStats[apt.dentistName]++
      }
    })

    return Object.entries(dentistStats).map(([name, count]) => ({
      name: name.replace('Dr. ', ''),
      Randevu: count,
    }))
  }

  const weeklyRevenue = getWeeklyRevenue()
  const weeklyPatientCount = getWeeklyPatientCount()
  const monthlyAppointmentCount = getMonthlyAppointmentCount()
  const appointmentsChartData = getAppointmentsChartData()
  const dentistPerformanceData = getDentistPerformanceData()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Raporlar</h1>
          <p className="text-muted-foreground">
            {isReceptionist 
              ? 'Randevu raporları ve istatistikler'
              : isDentist
              ? 'Randevu ve hasta raporları'
              : 'Detaylı raporlar ve analizler'
            }
          </p>
        </div>
        <div className="flex gap-2">
          <Select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
          >
            <option value="weekly">Haftalık</option>
            <option value="monthly">Aylık</option>
            <option value="yearly">Yıllık</option>
          </Select>
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Dışa Aktar
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {isReceptionist && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Bu Ay Oluşturulan Randevular</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{monthlyAppointmentCount}</div>
              <p className="text-xs text-muted-foreground">
                Bu ay içinde oluşturduğunuz randevular
              </p>
            </CardContent>
          </Card>
        )}

        {!isReceptionist && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Bu Hafta Gelir</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(weeklyRevenue)}</div>
              <p className="text-xs text-muted-foreground">
                Tamamlanan randevulardan
              </p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bu Hafta Hasta</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{weeklyPatientCount}</div>
            <p className="text-xs text-muted-foreground">
              Benzersiz hasta sayısı
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Randevu</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{roleAppointments.length}</div>
            <p className="text-xs text-muted-foreground">
              {isReceptionist ? 'Tüm randevular' : isDentist ? 'Randevularım' : 'Toplam randevular'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tamamlanan</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {roleAppointments.filter(apt => apt.status === 'completed').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Tamamlanan randevular
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Haftalık Randevu Trendi</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={appointmentsChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="Randevular" stroke="#3b82f6" strokeWidth={2} />
                <Line type="monotone" dataKey="Tamamlanan" stroke="#10b981" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {isAdmin && dentistPerformanceData.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Diş Hekimi Performansı</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dentistPerformanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Randevu" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {!isAdmin && (
          <Card>
            <CardHeader>
              <CardTitle>Randevu Durumu Dağılımı</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={[
                  { name: 'Planlandı', value: roleAppointments.filter(apt => apt.status === 'scheduled').length },
                  { name: 'Onaylandı', value: roleAppointments.filter(apt => apt.status === 'confirmed').length },
                  { name: 'Devam Ediyor', value: roleAppointments.filter(apt => apt.status === 'in-progress').length },
                  { name: 'Tamamlandı', value: roleAppointments.filter(apt => apt.status === 'completed').length },
                  { name: 'İptal', value: roleAppointments.filter(apt => apt.status === 'cancelled').length },
                ]}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Recent Appointments Table */}
      <Card>
        <CardHeader>
          <CardTitle>Son Randevular</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b">
                  <th className="p-2 text-left text-sm font-medium">Tarih</th>
                  <th className="p-2 text-left text-sm font-medium">Saat</th>
                  <th className="p-2 text-left text-sm font-medium">Hasta</th>
                  {isAdmin && <th className="p-2 text-left text-sm font-medium">Diş Hekimi</th>}
                  <th className="p-2 text-left text-sm font-medium">Durum</th>
                  <th className="p-2 text-left text-sm font-medium">Tip</th>
                </tr>
              </thead>
              <tbody>
                {roleAppointments.slice(0, 10).map((appointment) => (
                  <tr key={appointment.id} className="border-b hover:bg-muted/50">
                    <td className="p-2 text-sm">{formatDate(appointment.date)}</td>
                    <td className="p-2 text-sm">{formatTime(appointment.startTime)}</td>
                    <td className="p-2 text-sm">{appointment.patientName}</td>
                    {isAdmin && <td className="p-2 text-sm">{appointment.dentistName}</td>}
                    <td className="p-2 text-sm">
                      <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                        appointment.status === 'completed' ? 'bg-green-100 text-green-800' :
                        appointment.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                        appointment.status === 'in-progress' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {APPOINTMENT_STATUS_LABELS[appointment.status]}
                      </span>
                    </td>
                    <td className="p-2 text-sm">{APPOINTMENT_TYPE_LABELS[appointment.type]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

