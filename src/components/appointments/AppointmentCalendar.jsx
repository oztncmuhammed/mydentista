import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import { Card, CardContent } from '../ui/Card'
import useAppointmentStore from '../../store/appointmentStore'
import { APPOINTMENT_TYPE_LABELS } from '../../utils/constants'

// Turkish locale configuration
const trLocale = {
  code: 'tr',
  week: {
    dow: 1,
    doy: 4,
  },
  buttonText: {
    prev: 'Önceki',
    next: 'Sonraki',
    today: 'Bugün',
    year: 'Yıl',
    month: 'Ay',
    week: 'Hafta',
    day: 'Gün',
    list: 'Liste',
  },
  weekText: 'Hf',
  allDayText: 'Tüm Gün',
  moreLinkText: 'daha fazla',
  noEventsText: 'Gösterilecek etkinlik yok',
  monthNames: [
    'Ocak',
    'Şubat',
    'Mart',
    'Nisan',
    'Mayıs',
    'Haziran',
    'Temmuz',
    'Ağustos',
    'Eylül',
    'Ekim',
    'Kasım',
    'Aralık',
  ],
  monthNamesShort: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'],
  dayNames: ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'],
  dayNamesShort: ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'],
}

export const AppointmentCalendar = ({ onEventClick, onDateClick }) => {
  const { appointments } = useAppointmentStore()

  const events = appointments.map((apt) => ({
    id: apt.id,
    title: `${apt.patientName} - ${APPOINTMENT_TYPE_LABELS[apt.type]}`,
    start: `${apt.date}T${apt.startTime}`,
    end: `${apt.date}T${apt.endTime}`,
    backgroundColor: getEventColor(apt.type),
    borderColor: getEventColor(apt.type),
    extendedProps: apt,
  }))

  function getEventColor(type) {
    const colors = {
      'check-up': '#3b82f6',
      'filling': '#10b981',
      'root-canal': '#f59e0b',
      'implant': '#8b5cf6',
      'emergency': '#ef4444',
    }
    return colors[type] || '#6b7280'
  }

  return (
    <Card>
      <CardContent className="p-6">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="timeGridWeek"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay',
          }}
          events={events}
          eventClick={(info) => {
            onEventClick?.(info.event.extendedProps)
          }}
          dateClick={(info) => {
            onDateClick?.(info.dateStr.split('T')[0])
          }}
          locale={trLocale}
          height="auto"
          allDaySlot={false}
          slotMinTime="08:00:00"
          slotMaxTime="18:00:00"
          weekends={true}
          editable={false}
          selectable={true}
        />
      </CardContent>
    </Card>
  )
}

