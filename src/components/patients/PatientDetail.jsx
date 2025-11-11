import { useState } from 'react'
import { 
  X, 
  Upload, 
  Image as ImageIcon, 
  FileText, 
  Calendar, 
  User, 
  Trash2,
  Plus,
  Edit,
  Save,
  X as XIcon
} from 'lucide-react'
import { Dialog, DialogHeader, DialogTitle, DialogContent, DialogClose } from '../ui/Dialog'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../ui/Tabs'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Label } from '../ui/Label'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { Odontogram } from '../odontogram/Odontogram'
import usePatientStore from '../../store/patientStore'
import useAuthStore from '../../store/authStore'
import { formatDate, formatDateTime } from '../../utils/format'
import { GENDER_LABELS, USER_ROLES } from '../../utils/constants'
import { toast } from 'react-toastify'

export const PatientDetail = ({ patient, open, onClose }) => {
  const { 
    addXray, 
    deleteXray, 
    addTreatmentNote, 
    deleteTreatmentNote, 
    updateTreatmentNote,
    getPatientById 
  } = usePatientStore()
  const { user, hasRole } = useAuthStore()
  const [xrayUrl, setXrayUrl] = useState('')
  const [xrayType, setXrayType] = useState('panoramik')
  const [xrayDate, setXrayDate] = useState(new Date().toISOString().split('T')[0])
  const [xrayDescription, setXrayDescription] = useState('')
  const [showXrayForm, setShowXrayForm] = useState(false)
  const [newNote, setNewNote] = useState('')
  const [editingNoteId, setEditingNoteId] = useState(null)
  const [editNoteText, setEditNoteText] = useState('')

  if (!patient) return null

  // Get latest patient data to reflect updates
  const currentPatient = getPatientById(patient.id) || patient

  const canAddXray = hasRole(USER_ROLES.ADMIN) || hasRole(USER_ROLES.DENTIST)
  const canAddNotes = hasRole(USER_ROLES.ADMIN) || hasRole(USER_ROLES.DENTIST)
  const canViewOdontogram = hasRole(USER_ROLES.ADMIN) || hasRole(USER_ROLES.DENTIST)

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

  const handleAddXray = () => {
    if (!xrayUrl.trim()) {
      toast.error('X-Ray URL giriniz')
      return
    }

    addXray(currentPatient.id, {
      url: xrayUrl,
      type: xrayType,
      date: xrayDate,
      description: xrayDescription,
    })

    toast.success('X-Ray eklendi')
    setXrayUrl('')
    setXrayType('panoramik')
    setXrayDate(new Date().toISOString().split('T')[0])
    setXrayDescription('')
    setShowXrayForm(false)
  }

  const handleDeleteXray = (xrayId) => {
    if (window.confirm('Bu X-Ray\'i silmek istediğinize emin misiniz?')) {
      deleteXray(currentPatient.id, xrayId)
      toast.success('X-Ray silindi')
    }
  }

  const handleAddNote = () => {
    if (!newNote.trim()) {
      toast.error('Not giriniz')
      return
    }

    addTreatmentNote(
      currentPatient.id,
      {
        note: newNote,
        treatmentDate: new Date().toISOString().split('T')[0],
      },
      user?.name || 'Sistem'
    )

    toast.success('Not eklendi')
    setNewNote('')
  }

  const handleEditNote = (note) => {
    setEditingNoteId(note.id)
    setEditNoteText(note.note)
  }

  const handleSaveNote = (noteId) => {
    if (!editNoteText.trim()) {
      toast.error('Not boş olamaz')
      return
    }

    updateTreatmentNote(currentPatient.id, noteId, { note: editNoteText })
    toast.success('Not güncellendi')
    setEditingNoteId(null)
    setEditNoteText('')
  }

  const handleDeleteNote = (noteId) => {
    if (window.confirm('Bu notu silmek istediğinize emin misiniz?')) {
      deleteTreatmentNote(currentPatient.id, noteId)
      toast.success('Not silindi')
    }
  }

  const xrays = currentPatient.xrays || []
  const treatmentNotes = currentPatient.treatmentNotes || []

  // Sort notes by date (newest first)
  const sortedNotes = [...treatmentNotes].sort((a, b) => 
    new Date(b.createdAt) - new Date(a.createdAt)
  )

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogHeader>
        <DialogTitle>{currentPatient.name} - Hasta Profili</DialogTitle>
        <DialogClose onClose={onClose} />
      </DialogHeader>
      <DialogContent>
        <Tabs defaultValue="general" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="general">Genel Bilgiler</TabsTrigger>
            <TabsTrigger value="xrays">
              Çene Filmleri ({xrays.length})
            </TabsTrigger>
            <TabsTrigger value="notes">
              Tedavi Notları ({treatmentNotes.length})
            </TabsTrigger>
            {canViewOdontogram && (
              <TabsTrigger value="odontogram">Diş Haritası</TabsTrigger>
            )}
          </TabsList>

          {/* Genel Bilgiler Tab */}
          <TabsContent value="general" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Kişisel Bilgiler</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">Ad Soyad</Label>
                    <p className="text-lg font-medium">{currentPatient.name}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Yaş</Label>
                    <p className="text-lg">{calculateAge(currentPatient.dateOfBirth)}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Doğum Tarihi</Label>
                    <p className="text-lg">{formatDate(currentPatient.dateOfBirth)}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Cinsiyet</Label>
                    <p className="text-lg">
                      <Badge variant="outline">
                        {GENDER_LABELS[currentPatient.gender] || '-'}
                      </Badge>
                    </p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Telefon</Label>
                    <p className="text-lg">{currentPatient.phone}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Email</Label>
                    <p className="text-lg">{currentPatient.email || '-'}</p>
                  </div>
                </div>

                {currentPatient.allergies && (
                  <div>
                    <Label className="text-muted-foreground">Alerjiler</Label>
                    <p className="text-lg text-destructive">{currentPatient.allergies}</p>
                  </div>
                )}

                {currentPatient.notes && (
                  <div>
                    <Label className="text-muted-foreground">Notlar</Label>
                    <p className="text-lg">{currentPatient.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* X-Rays Tab */}
          <TabsContent value="xrays" className="space-y-4">
            {canAddXray && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Yeni Çene Filmi Ekle</CardTitle>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowXrayForm(!showXrayForm)}
                    >
                      {showXrayForm ? <XIcon className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    </Button>
                  </div>
                </CardHeader>
                {showXrayForm && (
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>X-Ray URL *</Label>
                        <Input
                          placeholder="https://example.com/xray.jpg"
                          value={xrayUrl}
                          onChange={(e) => setXrayUrl(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Tip</Label>
                        <select
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          value={xrayType}
                          onChange={(e) => setXrayType(e.target.value)}
                        >
                          <option value="panoramik">Panoramik</option>
                          <option value="periapikal">Periapikal</option>
                          <option value="bitewing">Bitewing</option>
                          <option value="cefalometrik">Sefalometrik</option>
                          <option value="3d">3D Görüntü</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Tarih</Label>
                      <Input
                        type="date"
                        value={xrayDate}
                        onChange={(e) => setXrayDate(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Açıklama</Label>
                      <Input
                        placeholder="X-Ray açıklaması..."
                        value={xrayDescription}
                        onChange={(e) => setXrayDescription(e.target.value)}
                      />
                    </div>
                    <Button onClick={handleAddXray}>
                      <Upload className="mr-2 h-4 w-4" />
                      X-Ray Ekle
                    </Button>
                  </CardContent>
                )}
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Çene Filmleri ({xrays.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {xrays.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    Henüz çene filmi eklenmemiş
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {xrays.map((xray) => (
                      <Card key={xray.id}>
                        <CardContent className="p-4 space-y-2">
                          <div className="flex items-center justify-between">
                            <Badge variant="outline">{xray.type}</Badge>
                            {canAddXray && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteXray(xray.id)}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            )}
                          </div>
                          <div className="aspect-video bg-muted rounded-lg overflow-hidden">
                            <img
                              src={xray.url}
                              alt={xray.description || xray.type}
                              className="w-full h-full object-contain"
                              onError={(e) => {
                                e.target.src = 'https://via.placeholder.com/400x300?text=X-Ray+Görüntüsü'
                              }}
                            />
                          </div>
                          {xray.description && (
                            <p className="text-sm text-muted-foreground">{xray.description}</p>
                          )}
                          <p className="text-xs text-muted-foreground">
                            {formatDate(xray.date)}
                          </p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Treatment Notes Tab */}
          <TabsContent value="notes" className="space-y-4">
            {canAddNotes && (
              <Card>
                <CardHeader>
                  <CardTitle>Yeni Tedavi Notu</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Not</Label>
                    <textarea
                      className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      placeholder="Tedavi notları, gözlemler, öneriler..."
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                    />
                  </div>
                  <Button onClick={handleAddNote}>
                    <Plus className="mr-2 h-4 w-4" />
                    Not Ekle
                  </Button>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Tedavi Notları ({treatmentNotes.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {sortedNotes.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    Henüz tedavi notu eklenmemiş
                  </p>
                ) : (
                  <div className="space-y-4">
                    {sortedNotes.map((note) => (
                      <Card key={note.id}>
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              {editingNoteId === note.id ? (
                                <div className="space-y-2">
                                  <textarea
                                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    value={editNoteText}
                                    onChange={(e) => setEditNoteText(e.target.value)}
                                  />
                                  <div className="flex gap-2">
                                    <Button
                                      size="sm"
                                      onClick={() => handleSaveNote(note.id)}
                                    >
                                      <Save className="h-4 w-4 mr-2" />
                                      Kaydet
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => {
                                        setEditingNoteId(null)
                                        setEditNoteText('')
                                      }}
                                    >
                                      İptal
                                    </Button>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <p className="text-sm whitespace-pre-wrap">{note.note}</p>
                                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                                    <span>
                                      <User className="h-3 w-3 inline mr-1" />
                                      {note.createdBy}
                                    </span>
                                    <span>
                                      <Calendar className="h-3 w-3 inline mr-1" />
                                      {formatDateTime(note.createdAt)}
                                    </span>
                                  </div>
                                </>
                              )}
                            </div>
                            {canAddNotes && editingNoteId !== note.id && (
                              <div className="flex gap-2 ml-4">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleEditNote(note)}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDeleteNote(note.id)}
                                >
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Odontogram Tab */}
          {canViewOdontogram && (
            <TabsContent value="odontogram">
              <Card>
                <CardHeader>
                  <CardTitle>Diş Haritası</CardTitle>
                </CardHeader>
                <CardContent>
                  <Odontogram
                    patientId={currentPatient.id}
                    onToothClick={(toothNumber, state) => {
                      console.log(`Tooth ${toothNumber} state changed to ${state}`)
                      // In real app, this would save to backend
                    }}
                  />
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}

