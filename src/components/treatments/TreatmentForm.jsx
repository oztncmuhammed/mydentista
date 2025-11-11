import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Label } from '../ui/Label'
import { Select } from '../ui/Select'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import useTreatmentStore, { TREATMENT_TYPES, TREATMENT_STATUS } from '../../store/treatmentStore'
import usePatientStore from '../../store/patientStore'
import useAuthStore from '../../store/authStore'

const treatmentSchema = z.object({
  patientId: z.string().min(1, 'Hasta seçilmelidir'),
  treatmentType: z.string().min(1, 'Tedavi tipi seçilmelidir'),
  toothNumber: z.string().optional(),
  description: z.string().min(1, 'Açıklama girilmelidir'),
  date: z.string().min(1, 'Tarih seçilmelidir'),
  cost: z.string().min(1, 'Maliyet girilmelidir'),
  status: z.string().min(1, 'Durum seçilmelidir'),
  notes: z.string().optional(),
})

export const TreatmentForm = ({ treatment, onClose, onSuccess }) => {
  const { addTreatment, updateTreatment } = useTreatmentStore()
  const { patients } = usePatientStore()
  const { user } = useAuthStore()

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm({
    resolver: zodResolver(treatmentSchema),
    defaultValues: treatment || {
      patientId: '',
      treatmentType: '',
      toothNumber: '',
      description: '',
      date: new Date().toISOString().split('T')[0],
      cost: '',
      status: 'planned',
      notes: '',
    },
  })

  const selectedPatientId = watch('patientId')
  const selectedPatient = patients.find((p) => p.id === selectedPatientId)

  const onSubmit = (data) => {
    const treatmentData = {
      ...data,
      patientName: selectedPatient?.name || '',
      dentistId: user?.id || '1',
      dentistName: user?.name || '',
      cost: parseFloat(data.cost),
      toothNumber: data.toothNumber || null,
    }

    if (treatment) {
      updateTreatment(treatment.id, treatmentData)
    } else {
      addTreatment(treatmentData)
    }

    onSuccess?.()
    onClose()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{treatment ? 'Tedavi Düzenle' : 'Yeni Tedavi Planı'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="patientId">Hasta *</Label>
            <Select id="patientId" {...register('patientId')}>
              <option value="">Hasta seçin</option>
              {patients.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.name} - {patient.phone}
                </option>
              ))}
            </Select>
            {errors.patientId && (
              <p className="text-sm text-destructive">{errors.patientId.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="treatmentType">Tedavi Tipi *</Label>
              <Select id="treatmentType" {...register('treatmentType')}>
                <option value="">Tedavi tipi seçin</option>
                {Object.entries(TREATMENT_TYPES).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
              {errors.treatmentType && (
                <p className="text-sm text-destructive">{errors.treatmentType.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="toothNumber">Diş Numarası</Label>
              <Input id="toothNumber" {...register('toothNumber')} placeholder="16, 36, vb." />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Açıklama *</Label>
            <textarea
              id="description"
              {...register('description')}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Tedavi açıklaması..."
            />
            {errors.description && (
              <p className="text-sm text-destructive">{errors.description.message}</p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Tarih *</Label>
              <Input id="date" type="date" {...register('date')} />
              {errors.date && (
                <p className="text-sm text-destructive">{errors.date.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="cost">Maliyet (TL) *</Label>
              <Input id="cost" type="number" {...register('cost')} placeholder="500" />
              {errors.cost && (
                <p className="text-sm text-destructive">{errors.cost.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Durum *</Label>
              <Select id="status" {...register('status')}>
                {Object.entries(TREATMENT_STATUS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
              {errors.status && (
                <p className="text-sm text-destructive">{errors.status.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notlar</Label>
            <textarea
              id="notes"
              {...register('notes')}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Tedavi notları..."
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

