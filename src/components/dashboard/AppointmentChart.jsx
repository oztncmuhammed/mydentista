import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

const data = [
  { name: 'Pzt', appointments: 12, completed: 10 },
  { name: 'Sal', appointments: 15, completed: 14 },
  { name: 'Çar', appointments: 18, completed: 16 },
  { name: 'Per', appointments: 20, completed: 18 },
  { name: 'Cum', appointments: 16, completed: 15 },
  { name: 'Cmt', appointments: 8, completed: 7 },
  { name: 'Paz', appointments: 5, completed: 4 },
]

export const AppointmentChart = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Haftalık Randevu Trendi</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="appointments"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              name="Randevular"
            />
            <Line
              type="monotone"
              dataKey="completed"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              strokeDasharray="5 5"
              name="Tamamlanan"
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

