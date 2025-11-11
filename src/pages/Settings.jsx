import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Label } from '../components/ui/Label'
import { Select } from '../components/ui/Select'
import { Settings as SettingsIcon, Building2, Bell, Shield, Database, Users } from 'lucide-react'
import useAuthStore from '../store/authStore'
import { USER_ROLES } from '../utils/constants'
import { toast } from 'react-toastify'

export const Settings = () => {
  const { user, hasRole } = useAuthStore()
  const isAdmin = hasRole(USER_ROLES.ADMIN)
  const [settings, setSettings] = useState({
    clinicName: 'MyDentista Diş Kliniği',
    clinicAddress: 'İstanbul, Türkiye',
    clinicPhone: '0212 123 45 67',
    clinicEmail: 'info@mydentista.com',
    workingHours: {
      start: '09:00',
      end: '18:00',
    },
    appointmentDuration: '30',
    notificationEnabled: true,
    emailNotifications: true,
    smsNotifications: false,
  })

  const handleSave = () => {
    // In a real app, this would save to backend
    toast.success('Ayarlar kaydedildi')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Ayarlar</h1>
        <p className="text-muted-foreground">Sistem ayarları ve konfigürasyon</p>
      </div>

      {/* Clinic Settings - Only for Admin */}
      {isAdmin && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Klinik Bilgileri
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="clinicName">Klinik Adı</Label>
              <Input
                id="clinicName"
                value={settings.clinicName}
                onChange={(e) => setSettings({ ...settings, clinicName: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="clinicAddress">Adres</Label>
              <Input
                id="clinicAddress"
                value={settings.clinicAddress}
                onChange={(e) => setSettings({ ...settings, clinicAddress: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="clinicPhone">Telefon</Label>
                <Input
                  id="clinicPhone"
                  value={settings.clinicPhone}
                  onChange={(e) => setSettings({ ...settings, clinicPhone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="clinicEmail">Email</Label>
                <Input
                  id="clinicEmail"
                  type="email"
                  value={settings.clinicEmail}
                  onChange={(e) => setSettings({ ...settings, clinicEmail: e.target.value })}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Working Hours - Only for Admin */}
      {isAdmin && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <SettingsIcon className="h-5 w-5" />
              Çalışma Saatleri
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="workingHoursStart">Başlangıç Saati</Label>
                <Input
                  id="workingHoursStart"
                  type="time"
                  value={settings.workingHours.start}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      workingHours: { ...settings.workingHours, start: e.target.value },
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="workingHoursEnd">Bitiş Saati</Label>
                <Input
                  id="workingHoursEnd"
                  type="time"
                  value={settings.workingHours.end}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      workingHours: { ...settings.workingHours, end: e.target.value },
                    })
                  }
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="appointmentDuration">Randevu Süresi (dakika)</Label>
              <Input
                id="appointmentDuration"
                type="number"
                value={settings.appointmentDuration}
                onChange={(e) => setSettings({ ...settings, appointmentDuration: e.target.value })}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Bildirim Ayarları
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="notificationEnabled">Bildirimleri Etkinleştir</Label>
              <p className="text-sm text-muted-foreground">Sistem bildirimlerini al</p>
            </div>
            <input
              id="notificationEnabled"
              type="checkbox"
              checked={settings.notificationEnabled}
              onChange={(e) => setSettings({ ...settings, notificationEnabled: e.target.checked })}
              className="h-4 w-4"
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="emailNotifications">Email Bildirimleri</Label>
              <p className="text-sm text-muted-foreground">Email ile bildirim al</p>
            </div>
            <input
              id="emailNotifications"
              type="checkbox"
              checked={settings.emailNotifications}
              onChange={(e) => setSettings({ ...settings, emailNotifications: e.target.checked })}
              className="h-4 w-4"
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="smsNotifications">SMS Bildirimleri</Label>
              <p className="text-sm text-muted-foreground">SMS ile bildirim al</p>
            </div>
            <input
              id="smsNotifications"
              type="checkbox"
              checked={settings.smsNotifications}
              onChange={(e) => setSettings({ ...settings, smsNotifications: e.target.checked })}
              className="h-4 w-4"
            />
          </div>
        </CardContent>
      </Card>

      {/* User Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Kullanıcı Bilgileri
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Ad Soyad</Label>
            <Input value={user?.name || ''} disabled />
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input value={user?.email || ''} disabled />
          </div>
          <div className="space-y-2">
            <Label>Rol</Label>
            <Input value={user?.role || ''} disabled />
          </div>
        </CardContent>
      </Card>

      {/* System Settings - Only for Admin */}
      {isAdmin && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Sistem Ayarları
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="dataBackup">Veri Yedekleme</Label>
              <Button variant="outline">Yedekleme Oluştur</Button>
              <p className="text-sm text-muted-foreground">Son yedekleme: Henüz yapılmadı</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="systemLogs">Sistem Logları</Label>
              <Button variant="outline">Logları Görüntüle</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-end">
        <Button onClick={handleSave}>Kaydet</Button>
      </div>
    </div>
  )
}
