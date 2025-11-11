import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Plus, Search, FileText, Calendar, User } from 'lucide-react'
import useAuthStore from '../store/authStore'
import { USER_ROLES } from '../utils/constants'
import { formatDate } from '../utils/format'

export const Treatments = () => {
  const { user, hasRole } = useAuthStore()
  const [searchQuery, setSearchQuery] = useState('')

  // Role-based permissions
  const isAdmin = hasRole(USER_ROLES.ADMIN)
  const isDentist = hasRole(USER_ROLES.DENTIST)

  // Mock treatment data - in real app, this would come from a store
  const mockTreatments = [
    {
      id: '1',
      patientId: '1',
      patientName: 'Ali Veli',
      treatmentType: 'Dolgu',
      toothNumber: '16',
      description: 'Üst sol azı diş dolgusu',
      date: '2024-01-15',
      status: 'completed',
      cost: 500,
      dentistName: user?.name || 'Dr. Ahmet Yılmaz',
    },
    {
      id: '2',
      patientId: '2',
      patientName: 'Fatma Yılmaz',
      treatmentType: 'Kanal Tedavisi',
      toothNumber: '36',
      description: 'Alt sağ azı diş kanal tedavisi',
      date: '2024-01-20',
      status: 'in-progress',
      cost: 1500,
      dentistName: user?.name || 'Dr. Ahmet Yılmaz',
    },
  ]

  const filteredTreatments = mockTreatments.filter(treatment => {
    // First, filter by role permissions
    if (!isAdmin && isDentist) {
      // Dentist sees only their treatments
      if (treatment.dentistName !== user?.name) {
        return false
      }
    }
    
    // Then, filter by search query if provided
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      return treatment.patientName.toLowerCase().includes(query) ||
             treatment.treatmentType.toLowerCase().includes(query) ||
             treatment.description.toLowerCase().includes(query)
    }
    
    return true
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Tedaviler</h1>
          <p className="text-muted-foreground">
            {isDentist ? 'Tedavi geçmişi ve planlarım' : 'Tedavi geçmişi ve planları'}
          </p>
        </div>
        {(isAdmin || isDentist) && (
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Tedavi
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Tedavi Listesi</CardTitle>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Hasta veya tedavi ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredTreatments.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                Tedavi bulunamadı
              </p>
            ) : (
              filteredTreatments.map((treatment) => (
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
                              {treatment.treatmentType} • Diş: {treatment.toothNumber}
                            </p>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground mt-2">
                          {treatment.description}
                        </p>
                        <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatDate(treatment.date)}
                          </span>
                          {isAdmin && (
                            <span className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              {treatment.dentistName}
                            </span>
                          )}
                          <span className="font-medium text-foreground">
                            {treatment.cost} TL
                          </span>
                        </div>
                      </div>
                      <div className="ml-4">
                        <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                          treatment.status === 'completed' ? 'bg-green-100 text-green-800' :
                          treatment.status === 'in-progress' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {treatment.status === 'completed' ? 'Tamamlandı' : 'Devam Ediyor'}
                        </span>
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

