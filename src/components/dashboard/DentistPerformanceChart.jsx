import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import useTreatmentStore from '../../store/treatmentStore'
import useAppointmentStore from '../../store/appointmentStore'
import useAuthStore from '../../store/authStore'
import { useMemo } from 'react'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']

export const DentistPerformanceChart = () => {
  const { user } = useAuthStore()
  const { appointments } = useAppointmentStore()
  const { getTreatmentStats, getTreatmentsByType, getTreatmentsByDentist } = useTreatmentStore()

  // Find dentist ID from user name
  const dentistId = user?.id || '1' // In real app, this would be the actual dentist ID
  
  const monthStart = useMemo(() => {
    const today = new Date()
    const start = new Date(today.getFullYear(), today.getMonth(), 1)
    return start.toISOString().split('T')[0]
  }, [])
  
  const todayStr = useMemo(() => {
    return new Date().toISOString().split('T')[0]
  }, [])

  // Get monthly stats
  const monthlyStats = useMemo(() => getTreatmentStats(dentistId, monthStart, todayStr), [dentistId, monthStart, todayStr])
  const treatmentsByType = useMemo(() => getTreatmentsByType(dentistId, monthStart, todayStr), [dentistId, monthStart, todayStr])

  // Get weekly appointment data
  const weeklyAppointments = useMemo(() => {
    const days = []
    const currentDate = new Date()
    const myAppointments = appointments.filter((apt) => 
      apt.dentistName?.toLowerCase().includes(user?.name?.toLowerCase() || '')
    )
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(currentDate)
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      const dayAppointments = myAppointments.filter((apt) => apt.date === dateStr)
      
      days.push({
        date: date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }),
        Randevular: dayAppointments.length,
        Tamamlanan: dayAppointments.filter((apt) => apt.status === 'completed').length,
      })
    }
    return days
  }, [appointments, user])

  // Treatment type data for pie chart
  const treatmentTypeData = Object.entries(treatmentsByType).map(([name, value]) => ({
    name,
    value,
  }))

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Haftalık Randevu Trendi</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={weeklyAppointments}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="Randevular" stroke="#3b82f6" strokeWidth={2} />
              <Line type="monotone" dataKey="Tamamlanan" stroke="#10b981" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tedavi Tipi Dağılımı</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={treatmentTypeData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {treatmentTypeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}

