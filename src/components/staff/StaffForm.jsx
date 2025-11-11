import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Label } from '../ui/Label'
import { Select } from '../ui/Select'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import useStaffStore from '../../store/staffStore'
import { USER_ROLES } from '../../utils/constants'

const staffSchema = z.object({
  name: z.string().min(2, 'Ad en az 2 karakter olmalıdır'),
  email: z.string().email('Geçerli bir email adresi girin'),
  phone: z.string().min(10, 'Telefon numarası geçerli olmalıdır'),
  role: z.string().min(1, 'Rol seçilmelidir'),
  specialty: z.string().optional(),
  status: z.string().min(1, 'Durum seçilmelidir'),
  hireDate: z.string().min(1, 'İşe başlama tarihi seçilmelidir'),
  salary: z.string().min(1, 'Maaş girilmelidir'),
  address: z.string().optional(),
  emergencyContact: z.string().optional(),
  notes: z.string().optional(),
})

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

export const StaffForm = ({ staff, onClose, onSuccess }) => {
  const { addStaff, updateStaff } = useStaffStore()

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm({
    resolver: zodResolver(staffSchema),
    defaultValues: staff || {
      name: '',
      email: '',
      phone: '',
      role: '',
      specialty: '',
      status: 'active',
      hireDate: '',
      salary: '',
      address: '',
      emergencyContact: '',
      notes: '',
    },
  })

  const selectedRole = watch('role')

  const onSubmit = (data) => {
    const staffData = {
      ...data,
      salary: parseFloat(data.salary),
      specialty: data.role === USER_ROLES.DENTIST ? data.specialty : null,
    }

    if (staff) {
      updateStaff(staff.id, staffData)
    } else {
      addStaff(staffData)
    }

    onSuccess?.()
    onClose()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{staff ? 'Personel Düzenle' : 'Yeni Personel'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Ad Soyad *</Label>
            <Input id="name" {...register('name')} placeholder="Ad Soyad" />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input id="email" type="email" {...register('email')} placeholder="email@example.com" />
              {errors.email && (
                <p className="text-sm text-destructive">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Telefon *</Label>
              <Input id="phone" {...register('phone')} placeholder="0532 123 45 67" />
              {errors.phone && (
                <p className="text-sm text-destructive">{errors.phone.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="role">Rol *</Label>
              <Select id="role" {...register('role')}>
                <option value="">Seçin</option>
                {Object.entries(ROLE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
              {errors.role && (
                <p className="text-sm text-destructive">{errors.role.message}</p>
              )}
            </div>

            {selectedRole === USER_ROLES.DENTIST && (
              <div className="space-y-2">
                <Label htmlFor="specialty">Uzmanlık Alanı</Label>
                <Input id="specialty" {...register('specialty')} placeholder="Ortodonti, Protez, vb." />
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="status">Durum *</Label>
              <Select id="status" {...register('status')}>
                {Object.entries(STATUS_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
              {errors.status && (
                <p className="text-sm text-destructive">{errors.status.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="hireDate">İşe Başlama Tarihi *</Label>
              <Input id="hireDate" type="date" {...register('hireDate')} />
              {errors.hireDate && (
                <p className="text-sm text-destructive">{errors.hireDate.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="salary">Maaş (TL) *</Label>
              <Input id="salary" type="number" {...register('salary')} placeholder="25000" />
              {errors.salary && (
                <p className="text-sm text-destructive">{errors.salary.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="emergencyContact">Acil Durum İletişim</Label>
              <Input id="emergencyContact" {...register('emergencyContact')} placeholder="0532 123 45 67" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Adres</Label>
            <Input id="address" {...register('address')} placeholder="Adres" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notlar</Label>
            <textarea
              id="notes"
              {...register('notes')}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Personel notları..."
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              İptal
            </Button>
            <Button type="submit">Kaydet</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

