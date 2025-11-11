import { useState, useMemo } from 'react'
import { Search, Eye, User, Phone, Mail, Calendar } from 'lucide-react'
import { Input } from '../components/ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PatientDetail } from '../components/patients/PatientDetail'
import useAppointmentStore from '../store/appointmentStore'
import usePatientStore from '../store/patientStore'
import useAuthStore from '../store/authStore'
import { formatDate } from '../utils/format'
import { GENDER_LABELS } from '../utils/constants'

export const MyPatients = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [showDetail, setShowDetail] = useState(false)
  const { appointments } = useAppointmentStore()
  const { patients } = usePatientStore()
  const { user } = useAuthStore()

  // Get my patients - patients who have appointments with me
  const myPatients = useMemo(() => {
    const myAppointments = appointments.filter((apt) => 
      apt.dentistName?.toLowerCase().includes(user?.name?.toLowerCase() || '')
    )
    const myPatientIds = new Set(myAppointments.map((apt) => apt.patientId))
    const myPatientsList = patients.filter((p) => myPatientIds.has(p.id))
    
    // Add appointment count for each patient
    return myPatientsList.map((patient) => {
      const patientAppointments = myAppointments.filter((apt) => apt.patientId === patient.id)
      const lastAppointment = patientAppointments
        .sort((a, b) => new Date(b.date) - new Date(a.date))[0]
      
      return {
        ...patient,
        appointmentCount: patientAppointments.length,
        lastAppointment: lastAppointment?.date,
        nextAppointment: patientAppointments
          .filter((apt) => apt.date >= new Date().toISOString().split('T')[0] && apt.status !== 'cancelled')
          .sort((a, b) => new Date(a.date) - new Date(b.date))[0]?.date,
      }
    })
  }, [appointments, patients, user])

  const filteredPatients = useMemo(() => {
    if (!searchQuery) return myPatients
    
    const query = searchQuery.toLowerCase()
    return myPatients.filter((patient) =>
      patient.name.toLowerCase().includes(query) ||
      patient.phone.includes(query) ||
      patient.email?.toLowerCase().includes(query)
    )
  }, [myPatients, searchQuery])

  const handleViewDetail = (patient) => {
    setSelectedPatient(patient)
    setShowDetail(true)
  }

  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return '-'
    const today = new Date()
    const birthDate = new Date(dateOfBirth)
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--
    }
    return age
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Hastalarım</h1>
          <p className="text-muted-foreground">
            Kendi hastalarınızın listesi ve detayları
          </p>
        </div>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Hasta ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Hasta</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{myPatients.length}</div>
            <p className="text-xs text-muted-foreground">Toplam hasta sayısı</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Randevu</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {myPatients.reduce((sum, p) => sum + p.appointmentCount, 0)}
            </div>
            <p className="text-xs text-muted-foreground">Toplam randevu sayısı</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Yaklaşan Randevular</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {myPatients.filter((p) => p.nextAppointment).length}
            </div>
            <p className="text-xs text-muted-foreground">Yaklaşan randevusu olan hasta</p>
          </CardContent>
        </Card>
      </div>

      {/* Patient List */}
      <Card>
        <CardHeader>
          <CardTitle>Hasta Listesi</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b">
                  <th className="p-2 text-left text-sm font-medium">Ad Soyad</th>
                  <th className="p-2 text-left text-sm font-medium">Yaş</th>
                  <th className="p-2 text-left text-sm font-medium">Cinsiyet</th>
                  <th className="p-2 text-left text-sm font-medium">İletişim</th>
                  <th className="p-2 text-left text-sm font-medium">Randevu Sayısı</th>
                  <th className="p-2 text-left text-sm font-medium">Son Randevu</th>
                  <th className="p-2 text-left text-sm font-medium">Sonraki Randevu</th>
                  <th className="p-2 text-left text-sm font-medium">İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="p-4 text-center text-muted-foreground">
                      {searchQuery ? 'Hasta bulunamadı' : 'Henüz hasta bulunmamaktadır'}
                    </td>
                  </tr>
                ) : (
                  filteredPatients.map((patient) => (
                    <tr key={patient.id} className="border-b hover:bg-muted/50">
                      <td className="p-2 text-sm font-medium">{patient.name}</td>
                      <td className="p-2 text-sm text-muted-foreground">
                        {calculateAge(patient.dateOfBirth)} yaş
                      </td>
                      <td className="p-2 text-sm text-muted-foreground">
                        {GENDER_LABELS[patient.gender] || '-'}
                      </td>
                      <td className="p-2 text-sm">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <Phone className="h-3 w-3" />
                            <span className="text-xs">{patient.phone}</span>
                          </div>
                          {patient.email && (
                            <div className="flex items-center gap-1 text-muted-foreground">
                              <Mail className="h-3 w-3" />
                              <span className="text-xs">{patient.email}</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="p-2 text-sm text-muted-foreground">
                        <Badge variant="outline">{patient.appointmentCount}</Badge>
                      </td>
                      <td className="p-2 text-sm text-muted-foreground">
                        {patient.lastAppointment ? formatDate(patient.lastAppointment) : '-'}
                      </td>
                      <td className="p-2 text-sm text-muted-foreground">
                        {patient.nextAppointment ? (
                          <Badge variant="default">{formatDate(patient.nextAppointment)}</Badge>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td className="p-2 text-sm">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewDetail(patient)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {showDetail && selectedPatient && (
        <PatientDetail
          patient={selectedPatient}
          open={showDetail}
          onClose={() => {
            setShowDetail(false)
            setSelectedPatient(null)
          }}
        />
      )}
    </div>
  )
}

