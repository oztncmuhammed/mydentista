import { useState } from 'react'
import { Plus, Search, Edit, Trash2, FileText, Calendar, User, DollarSign, CheckCircle2, Clock } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import useTreatmentStore from '../store/treatmentStore'
import usePatientStore from '../store/patientStore'
import useAuthStore from '../store/authStore'
import { TREATMENT_TYPES, TREATMENT_STATUS } from '../store/treatmentStore'
import { formatDate, formatCurrency } from '../utils/format'
import { toast } from 'react-toastify'
import { TreatmentForm } from '../components/treatments/TreatmentForm'

const STATUS_COLORS = {
  planned: 'outline',
  'in-progress': 'secondary',
  completed: 'default',
  cancelled: 'destructive',
}

export const TreatmentPlans = () => {
  const [showForm, setShowForm] = useState(false)
  const [selectedTreatment, setSelectedTreatment] = useState(null)
  const { getFilteredTreatments, setFilters, filters, deleteTreatment, getTreatmentStats } = useTreatmentStore()
  const { patients } = usePatientStore()
  const { user } = useAuthStore()
  
  const dentistId = user?.id || '1'
  const today = new Date()
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)
  const monthStartStr = monthStart.toISOString().split('T')[0]
  const todayStr = today.toISOString().split('T')[0]

  // Filter treatments by dentist
  const allTreatments = getFilteredTreatments()
  const myTreatments = allTreatments.filter((t) => t.dentistId === dentistId)
  const treatmentStats = getTreatmentStats(dentistId, monthStartStr, todayStr)

  const handleEdit = (treatment) => {
    setSelectedTreatment(treatment)
    setShowForm(true)
  }

  const handleDelete = (id) => {
    if (window.confirm('Bu tedaviyi silmek istediğinize emin misiniz?')) {
      deleteTreatment(id)
      toast.success('Tedavi silindi')
    }
  }

  const handleAdd = () => {
    setSelectedTreatment(null)
    setShowForm(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Tedavi Planları</h1>
          <p className="text-muted-foreground">Tedavi planlarınız ve geçmişi</p>
        </div>
        <Button onClick={handleAdd}>
          <Plus className="mr-2 h-4 w-4" />
          Yeni Tedavi Planı
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Tedavi</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{treatmentStats.total}</div>
            <p className="text-xs text-muted-foreground">Bu ay toplam tedavi</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tamamlanan</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{treatmentStats.completed}</div>
            <p className="text-xs text-muted-foreground">Tamamlanan tedaviler</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Devam Eden</CardTitle>
            <Clock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{treatmentStats.inProgress}</div>
            <p className="text-xs text-muted-foreground">Devam eden tedaviler</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bu Ay Gelir</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(treatmentStats.totalRevenue)}
            </div>
            <p className="text-xs text-muted-foreground">Bu ay toplam gelir</p>
          </CardContent>
        </Card>
      </div>

      {showForm && (
        <TreatmentForm
          treatment={selectedTreatment}
          onClose={() => {
            setShowForm(false)
            setSelectedTreatment(null)
          }}
          onSuccess={() => {
            setShowForm(false)
            setSelectedTreatment(null)
            toast.success(selectedTreatment ? 'Tedavi güncellendi' : 'Tedavi eklendi')
          }}
        />
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Tedavi Listesi</CardTitle>
            <div className="flex gap-2">
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Hasta veya tedavi ara..."
                  value={filters.searchQuery}
                  onChange={(e) => setFilters({ searchQuery: e.target.value })}
                  className="pl-10"
                />
              </div>
              <Select
                value={filters.status}
                onChange={(e) => setFilters({ status: e.target.value })}
              >
                <option value="">Tüm Durumlar</option>
                <option value="planned">Planlandı</option>
                <option value="in-progress">Devam Ediyor</option>
                <option value="completed">Tamamlandı</option>
                <option value="cancelled">İptal Edildi</option>
              </Select>
              <Select
                value={filters.treatmentType}
                onChange={(e) => setFilters({ treatmentType: e.target.value })}
              >
                <option value="">Tüm Tedaviler</option>
                {Object.entries(TREATMENT_TYPES).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {myTreatments.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                Tedavi bulunamadı
              </p>
            ) : (
              myTreatments.map((treatment) => (
                <Card key={treatment.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                            <FileText className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="font-medium">{treatment.patientName}</p>
                            <p className="text-sm text-muted-foreground">
                              {treatment.treatmentTypeLabel} {treatment.toothNumber && `• Diş: ${treatment.toothNumber}`}
                            </p>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground mt-2">
                          {treatment.description}
                        </p>
                        {treatment.notes && (
                          <p className="text-sm text-muted-foreground mt-1 italic">
                            Not: {treatment.notes}
                          </p>
                        )}
                        <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatDate(treatment.date)}
                          </span>
                          <span className="flex items-center gap-1">
                            <DollarSign className="h-3 w-3" />
                            {formatCurrency(treatment.cost)}
                          </span>
                        </div>
                      </div>
                      <div className="ml-4 flex items-center gap-2">
                        <Badge variant={STATUS_COLORS[treatment.status]}>
                          {TREATMENT_STATUS[treatment.status]}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(treatment)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(treatment.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

