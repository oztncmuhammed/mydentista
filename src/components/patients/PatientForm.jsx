import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Label } from '../ui/Label'
import { Select } from '../ui/Select'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import usePatientStore from '../../store/patientStore'
import { GENDERS, GENDER_LABELS } from '../../utils/constants'
import { toast } from 'react-toastify'

const patientSchema = z.object({
  name: z.string().min(2, 'Ad en az 2 karakter olmalıdır'),
  phone: z.string().min(10, 'Telefon numarası geçerli olmalıdır'),
  email: z.string().email('Geçerli bir email adresi girin').optional().or(z.literal('')),
  dateOfBirth: z.string().min(1, 'Doğum tarihi seçilmelidir'),
  gender: z.string().min(1, 'Cinsiyet seçilmelidir'),
  allergies: z.string().optional(),
  notes: z.string().optional(),
})

export const PatientForm = ({ patient, onClose, onSuccess }) => {
  const { addPatient, updatePatient } = usePatientStore()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(patientSchema),
    defaultValues: patient || {
      name: '',
      phone: '',
      email: '',
      dateOfBirth: '',
      gender: '',
      allergies: '',
      notes: '',
    },
  })

  const onSubmit = (data) => {
    if (patient) {
      updatePatient(patient.id, data)
      toast.success('Hasta bilgileri güncellendi')
    } else {
      addPatient(data)
      toast.success('Yeni hasta eklendi')
    }

    onSuccess?.()
    onClose()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{patient ? 'Hasta Düzenle' : 'Yeni Hasta'}</CardTitle>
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
              <Label htmlFor="phone">Telefon *</Label>
              <Input id="phone" {...register('phone')} placeholder="0532 123 45 67" />
              {errors.phone && (
                <p className="text-sm text-destructive">{errors.phone.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...register('email')} placeholder="email@example.com" />
              {errors.email && (
                <p className="text-sm text-destructive">{errors.email.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dateOfBirth">Doğum Tarihi *</Label>
              <Input id="dateOfBirth" type="date" {...register('dateOfBirth')} />
              {errors.dateOfBirth && (
                <p className="text-sm text-destructive">{errors.dateOfBirth.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="gender">Cinsiyet *</Label>
              <Select id="gender" {...register('gender')}>
                <option value="">Seçin</option>
                {Object.entries(GENDER_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
              {errors.gender && (
                <p className="text-sm text-destructive">{errors.gender.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="allergies">Alerjiler</Label>
            <Input id="allergies" {...register('allergies')} placeholder="Bilinen alerjiler" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notlar</Label>
            <textarea
              id="notes"
              {...register('notes')}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Hasta notları..."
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

