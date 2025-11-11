import { useState } from 'react'
import { Plus, Search, Edit, Trash2, User, Mail, Phone, Building2, Calendar, DollarSign } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import useStaffStore from '../store/staffStore'
import { USER_ROLES } from '../utils/constants'
import { formatDate, formatCurrency } from '../utils/format'
import { toast } from 'react-toastify'
import { StaffForm } from '../components/staff/StaffForm'

const ROLE_LABELS = {
  [USER_ROLES.ADMIN]: 'Yönetici',
  [USER_ROLES.DENTIST]: 'Diş Hekimi',
  [USER_ROLES.RECEPTIONIST]: 'Resepsiyonist',
  [USER_ROLES.ASSISTANT]: 'Asistan',
}

const STATUS_LABELS = {
  active: 'Aktif',
  inactive: 'Pasif',
  onLeave: 'İzinli',
}

export const Staff = () => {
  const [showForm, setShowForm] = useState(false)
  const [selectedStaff, setSelectedStaff] = useState(null)
  const { getFilteredStaff, setFilters, filters, deleteStaff, getStaffCountByRole, getActiveStaffCount } = useStaffStore()
  const staff = getFilteredStaff()
  const staffCountByRole = getStaffCountByRole()
  const activeStaffCount = getActiveStaffCount()

  const handleEdit = (staffMember) => {
    setSelectedStaff(staffMember)
    setShowForm(true)
  }

  const handleDelete = (id) => {
    if (window.confirm('Bu personeli silmek istediğinize emin misiniz?')) {
      deleteStaff(id)
      toast.success('Personel silindi')
    }
  }

  const handleAdd = () => {
    setSelectedStaff(null)
    setShowForm(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Personel Yönetimi</h1>
          <p className="text-muted-foreground">Personel bilgileri ve yönetimi</p>
        </div>
        <Button onClick={handleAdd}>
          <Plus className="mr-2 h-4 w-4" />
          Yeni Personel
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aktif Personel</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeStaffCount}</div>
            <p className="text-xs text-muted-foreground">Toplam aktif personel</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Diş Hekimleri</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{staffCountByRole[USER_ROLES.DENTIST] || 0}</div>
            <p className="text-xs text-muted-foreground">Aktif diş hekimi</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resepsiyonist</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{staffCountByRole[USER_ROLES.RECEPTIONIST] || 0}</div>
            <p className="text-xs text-muted-foreground">Aktif resepsiyonist</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Asistanlar</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{staffCountByRole[USER_ROLES.ASSISTANT] || 0}</div>
            <p className="text-xs text-muted-foreground">Aktif asistan</p>
          </CardContent>
        </Card>
      </div>

      {showForm && (
        <StaffForm
          staff={selectedStaff}
          onClose={() => {
            setShowForm(false)
            setSelectedStaff(null)
          }}
          onSuccess={() => {
            setShowForm(false)
            setSelectedStaff(null)
            toast.success(selectedStaff ? 'Personel güncellendi' : 'Personel eklendi')
          }}
        />
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Personel Listesi</CardTitle>
            <div className="flex gap-2">
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Personel ara..."
                  value={filters.searchQuery}
                  onChange={(e) => setFilters({ searchQuery: e.target.value })}
                  className="pl-10"
                />
              </div>
              <Select
                value={filters.role}
                onChange={(e) => setFilters({ role: e.target.value })}
              >
                <option value="">Tüm Roller</option>
                <option value={USER_ROLES.DENTIST}>Diş Hekimi</option>
                <option value={USER_ROLES.RECEPTIONIST}>Resepsiyonist</option>
                <option value={USER_ROLES.ASSISTANT}>Asistan</option>
              </Select>
              <Select
                value={filters.status}
                onChange={(e) => setFilters({ status: e.target.value })}
              >
                <option value="">Tüm Durumlar</option>
                <option value="active">Aktif</option>
                <option value="inactive">Pasif</option>
                <option value="onLeave">İzinli</option>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b">
                  <th className="p-2 text-left text-sm font-medium">Ad Soyad</th>
                  <th className="p-2 text-left text-sm font-medium">Rol</th>
                  <th className="p-2 text-left text-sm font-medium">Uzmanlık</th>
                  <th className="p-2 text-left text-sm font-medium">İletişim</th>
                  <th className="p-2 text-left text-sm font-medium">Maaş</th>
                  <th className="p-2 text-left text-sm font-medium">İşe Başlama</th>
                  <th className="p-2 text-left text-sm font-medium">Durum</th>
                  <th className="p-2 text-left text-sm font-medium">İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {staff.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="p-4 text-center text-muted-foreground">
                      Personel bulunamadı
                    </td>
                  </tr>
                ) : (
                  staff.map((staffMember) => (
                    <tr key={staffMember.id} className="border-b hover:bg-muted/50">
                      <td className="p-2 text-sm font-medium">{staffMember.name}</td>
                      <td className="p-2 text-sm">
                        <Badge variant="outline">{ROLE_LABELS[staffMember.role]}</Badge>
                      </td>
                      <td className="p-2 text-sm text-muted-foreground">
                        {staffMember.specialty || '-'}
                      </td>
                      <td className="p-2 text-sm">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <Mail className="h-3 w-3" />
                            <span className="text-xs">{staffMember.email}</span>
                          </div>
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <Phone className="h-3 w-3" />
                            <span className="text-xs">{staffMember.phone}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-2 text-sm font-medium">
                        {formatCurrency(staffMember.salary)}
                      </td>
                      <td className="p-2 text-sm text-muted-foreground">
                        {formatDate(staffMember.hireDate)}
                      </td>
                      <td className="p-2 text-sm">
                        <Badge
                          variant={
                            staffMember.status === 'active'
                              ? 'default'
                              : staffMember.status === 'onLeave'
                              ? 'secondary'
                              : 'outline'
                          }
                        >
                          {STATUS_LABELS[staffMember.status]}
                        </Badge>
                      </td>
                      <td className="p-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(staffMember)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(staffMember.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

