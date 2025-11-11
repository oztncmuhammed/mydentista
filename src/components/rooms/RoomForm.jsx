import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Label } from '../ui/Label'
import { Select } from '../ui/Select'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import useRoomStore from '../../store/roomStore'

const roomSchema = z.object({
  name: z.string().min(2, 'Oda adı en az 2 karakter olmalıdır'),
  floor: z.string().min(1, 'Kat seçilmelidir'),
  capacity: z.string().min(1, 'Kapasite girilmelidir'),
  status: z.string().min(1, 'Durum seçilmelidir'),
  notes: z.string().optional(),
})

const STATUS_LABELS = {
  available: 'Müsait',
  occupied: 'Dolu',
  maintenance: 'Bakımda',
  unavailable: 'Kullanılamaz',
}

export const RoomForm = ({ room, onClose, onSuccess }) => {
  const { addRoom, updateRoom } = useRoomStore()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(roomSchema),
    defaultValues: room || {
      name: '',
      floor: '1',
      capacity: '1',
      status: 'available',
      notes: '',
    },
  })

  const onSubmit = (data) => {
    const roomData = {
      ...data,
      capacity: parseInt(data.capacity),
      equipment: room?.equipment || [],
    }

    if (room) {
      updateRoom(room.id, roomData)
    } else {
      addRoom(roomData)
    }

    onSuccess?.()
    onClose()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{room ? 'Oda Düzenle' : 'Yeni Oda'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Oda Adı *</Label>
            <Input id="name" {...register('name')} placeholder="Muayene 1" />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="floor">Kat *</Label>
              <Select id="floor" {...register('floor')}>
                <option value="1">1. Kat</option>
                <option value="2">2. Kat</option>
                <option value="3">3. Kat</option>
                <option value="4">4. Kat</option>
              </Select>
              {errors.floor && (
                <p className="text-sm text-destructive">{errors.floor.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="capacity">Kapasite *</Label>
              <Input id="capacity" type="number" {...register('capacity')} placeholder="1" min="1" />
              {errors.capacity && (
                <p className="text-sm text-destructive">{errors.capacity.message}</p>
              )}
            </div>
          </div>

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
            <Label htmlFor="notes">Notlar</Label>
            <textarea
              id="notes"
              {...register('notes')}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Oda notları..."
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

