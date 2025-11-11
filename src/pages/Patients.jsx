import { useState } from 'react'
import { Plus, Search, Edit, Trash2, User, Eye } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table'
import { Badge } from '../components/ui/Badge'
import { PatientForm } from '../components/patients/PatientForm'
import { PatientDetail } from '../components/patients/PatientDetail'
import { Odontogram } from '../components/odontogram/Odontogram'
import usePatientStore from '../store/patientStore'
import useAuthStore from '../store/authStore'
import { formatDate } from '../utils/format'
import { GENDER_LABELS, USER_ROLES } from '../utils/constants'
import { toast } from 'react-toastify'

export const Patients = () => {
  const [showForm, setShowForm] = useState(false)
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [showDetail, setShowDetail] = useState(false)
  const [selectedPatientForDetail, setSelectedPatientForDetail] = useState(null)
  const [showOdontogram, setShowOdontogram] = useState(false)
  const [selectedPatientForOdontogram, setSelectedPatientForOdontogram] = useState(null)

  const { getFilteredPatients, setSearchQuery, searchQuery, deletePatient } = usePatientStore()
  const { hasRole } = useAuthStore()
  const patients = getFilteredPatients()
  
  // Role-based permissions
  // Resepsiyonist: Bu sayfaya erişemez (RouteGuard ile engellendi)
  // Diş Hekimi: Tüm CRUD işlemleri + Odontogram görüntüleme
  // Admin: Tüm işlemler
  const canCreate = hasRole(USER_ROLES.ADMIN) || hasRole(USER_ROLES.DENTIST)
  const canEdit = hasRole(USER_ROLES.ADMIN) || hasRole(USER_ROLES.DENTIST)
  const canDelete = hasRole(USER_ROLES.ADMIN) || hasRole(USER_ROLES.DENTIST)
  const canViewOdontogram = hasRole(USER_ROLES.ADMIN) || hasRole(USER_ROLES.DENTIST)

  const handleEdit = (patient) => {
    setSelectedPatient(patient)
    setShowForm(true)
  }

  const handleDelete = (id) => {
    if (window.confirm('Bu hastayı silmek istediğinize emin misiniz?')) {
      deletePatient(id)
      toast.success('Hasta silindi')
    }
  }

  const handleViewDetail = (patient) => {
    setSelectedPatientForDetail(patient)
    setShowDetail(true)
  }

  const handleViewOdontogram = (patient) => {
    setSelectedPatientForOdontogram(patient)
    setShowOdontogram(true)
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
          <h1 className="text-3xl font-bold">Hastalar</h1>
          <p className="text-muted-foreground">Hasta yönetimi ve kayıtları</p>
        </div>
        {canCreate && (
          <Button onClick={() => {
            setSelectedPatient(null)
            setShowForm(true)
          }}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Hasta
          </Button>
        )}
      </div>

      {showForm && (
        <PatientForm
          patient={selectedPatient}
          onClose={() => {
            setShowForm(false)
            setSelectedPatient(null)
          }}
          onSuccess={() => {
            setShowForm(false)
            setSelectedPatient(null)
          }}
        />
      )}

      <Card>
        <CardHeader>
          <CardTitle>Hasta Listesi</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Hasta ara (ad, telefon, email)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Hasta</TableHead>
                <TableHead>İletişim</TableHead>
                <TableHead>Doğum Tarihi</TableHead>
                <TableHead>Yaş</TableHead>
                <TableHead>Cinsiyet</TableHead>
                <TableHead>Alerjiler</TableHead>
                <TableHead>İşlemler</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {patients.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground">
                    Hasta bulunamadı
                  </TableCell>
                </TableRow>
              ) : (
                patients.map((patient) => (
                  <TableRow key={patient.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                          <User className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-medium">{patient.name}</p>
                          {patient.email && (
                            <p className="text-sm text-muted-foreground">{patient.email}</p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-sm">{patient.phone}</p>
                      </div>
                    </TableCell>
                    <TableCell>{formatDate(patient.dateOfBirth)}</TableCell>
                    <TableCell>{calculateAge(patient.dateOfBirth)}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {GENDER_LABELS[patient.gender] || '-'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">
                        {patient.allergies || '-'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewDetail(patient)}
                          title="Hasta Detayları"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {canEdit && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(patient)}
                            title="Düzenle"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        )}
                        {canViewOdontogram && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewOdontogram(patient)}
                            title="Diş Haritası"
                          >
                            Diş Haritası
                          </Button>
                        )}
                        {canDelete && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(patient.id)}
                            title="Sil"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {showDetail && selectedPatientForDetail && (
        <PatientDetail
          patient={selectedPatientForDetail}
          open={showDetail}
          onClose={() => {
            setShowDetail(false)
            setSelectedPatientForDetail(null)
          }}
        />
      )}

      {showOdontogram && selectedPatientForOdontogram && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>
                  {selectedPatientForOdontogram.name} - Odontogram
                </CardTitle>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowOdontogram(false)
                    setSelectedPatientForOdontogram(null)
                  }}
                >
                  Kapat
                </Button>
              </div>
            </CardHeader>
          </Card>
          <Odontogram
            patientId={selectedPatientForOdontogram.id}
            onToothClick={(toothNumber, state) => {
              console.log(`Tooth ${toothNumber} state changed to ${state}`)
              // In real app, this would save to backend
            }}
          />
        </div>
      )}
    </div>
  )
}

