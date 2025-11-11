# MyDentista - Diş Kliniği Yönetim Sistemi

Modern, hızlı ve kullanıcı dostu diş kliniği randevu ve hasta yönetim sistemi.

## 🚀 Özellikler

- **Randevu Yönetimi**: Tam CRUD işlemleri, takvim görünümü, çakışma kontrolü
- **Hasta Yönetimi**: Hasta kayıtları, profil yönetimi, arama ve filtreleme
- **Odontogram**: SVG tabanlı diş haritası komponenti
- **Dashboard**: KPI'lar, grafikler ve istatistikler
- **Rol Tabanlı Erişim**: Admin, Diş Hekimi, Asistan, Resepsiyonist
- **Firebase Authentication**: Güvenli kullanıcı kimlik doğrulama
- **Firebase Firestore**: Gerçek zamanlı veri yönetimi
- **Light/Dark Mode**: Tema desteği
- **Responsive Tasarım**: Mobil, tablet ve masaüstü uyumlu

## 🛠️ Teknolojiler

- **React.js 18** - UI framework
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Zustand** - State management
- **React Router v6** - Routing
- **React Hook Form + Zod** - Form validation
- **FullCalendar** - Calendar component
- **Recharts** - Charts
- **React Toastify** - Notifications
- **Lucide React** - Icons
- **Firebase** - Authentication & Database

## 📦 Kurulum

```bash
# Bağımlılıkları yükle
npm install

# Development server'ı başlat
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

## 🔥 Firebase Kurulumu

1. Firebase Console'da yeni bir proje oluşturun
2. Authentication'ı etkinleştirin (Email/Password)
3. Firestore Database'i oluşturun
4. Firebase config bilgilerinizi `src/config/firebase.js` dosyasına ekleyin

### Firestore Kuralları

Firestore Security Rules'unuzu şu şekilde ayarlayın:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    match /appointments/{appointmentId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    match /patients/{patientId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
  }
}
```

## 📁 Proje Yapısı

```
src/
├── components/
│   ├── appointments/     # Randevu komponenleri
│   ├── patients/         # Hasta komponenleri
│   ├── dashboard/        # Dashboard komponenleri
│   ├── odontogram/       # Odontogram komponenti
│   ├── layout/           # Layout komponenleri
│   └── ui/               # UI komponenleri (shadcn/ui style)
├── pages/                # Sayfa komponenleri
├── store/                # Zustand store'ları
├── services/             # API servisleri
├── config/               # Firebase configuration
├── utils/                # Utility fonksiyonları
├── App.jsx               # Ana uygulama komponenti
└── main.jsx              # Entry point
```

## 🎨 Tema

- Primary Color: Blue (#3b82f6)
- Background: White/Dark
- Corporate, clean design

## 🔐 Kullanıcı Rolleri

- **Admin**: Tüm özelliklere erişim
- **Dentist**: Randevular, hastalar, tedaviler
- **Assistant**: Randevular görüntüleme
- **Receptionist**: Randevular ve hasta yönetimi

## 📝 Özellikler

### Authentication

- Firebase Authentication ile güvenli giriş
- Email/Password authentication
- Kullanıcı kayıt sistemi
- Otomatik session yönetimi

### Veri Yönetimi

- Firebase Firestore ile gerçek zamanlı veri
- Kullanıcı profil yönetimi
- Rol tabanlı erişim kontrolü

## 🚧 Gelecek Geliştirmeler

- [ ] Tedavi geçmişi modülü
- [ ] Rapor modülü
- [ ] Bildirim sistemi
- [ ] Ödeme takibi
- [ ] SMS/Email bildirimleri
- [ ] Dosya yükleme (Firebase Storage)

## 📄 Lisans

MIT
...
