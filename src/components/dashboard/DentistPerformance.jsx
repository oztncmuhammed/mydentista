import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

const data = [
  { name: 'Dr. Ahmet Yılmaz', appointments: 45, revenue: 12500 },
  { name: 'Dr. Ayşe Demir', appointments: 38, revenue: 10200 },
  { name: 'Dr. Mehmet Kaya', appointments: 32, revenue: 9800 },
  { name: 'Dr. Zeynep Şahin', appointments: 28, revenue: 8700 },
]

export const DentistPerformance = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Diş Hekimi Performansı</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip />
            <Legend />
            <Bar yAxisId="left" dataKey="appointments" fill="hsl(var(--primary))" name="Randevu Sayısı" />
            <Bar yAxisId="right" dataKey="revenue" fill="hsl(var(--secondary))" name="Gelir (₺)" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

