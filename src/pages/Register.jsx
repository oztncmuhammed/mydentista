import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Label } from '../components/ui/Label'
import { Select } from '../components/ui/Select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import useAuthStore from '../store/authStore'
import { USER_ROLES } from '../utils/constants'
import { toast } from 'react-toastify'

const registerSchema = z.object({
  name: z
    .string()
    .min(1, 'Ad Soyad gereklidir')
    .min(2, 'Ad en az 2 karakter olmalıdır'),
  email: z
    .string()
    .min(1, 'Email gereklidir')
    .email('Geçerli bir email adresi girin'),
  password: z
    .string()
    .min(1, 'Şifre gereklidir')
    .min(6, 'Şifre en az 6 karakter olmalıdır'),
  confirmPassword: z
    .string()
    .min(1, 'Şifre onayı gereklidir')
    .min(6, 'Şifre onayı en az 6 karakter olmalıdır'),
  role: z
    .string()
    .min(1, 'Kullanıcı türü seçilmelidir')
    .refine((val) => {
      return val && val !== '' && [USER_ROLES.ADMIN, USER_ROLES.DENTIST, USER_ROLES.RECEPTIONIST, USER_ROLES.ASSISTANT].includes(val)
    }, {
      message: 'Geçerli bir kullanıcı türü seçin',
    }),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Şifreler eşleşmiyor',
  path: ['confirmPassword'],
})

const ROLE_LABELS = {
  [USER_ROLES.ADMIN]: 'Yönetici',
  [USER_ROLES.DENTIST]: 'Diş Hekimi',
  [USER_ROLES.RECEPTIONIST]: 'Resepsiyonist',
  [USER_ROLES.ASSISTANT]: 'Asistan',
}

export const Register = () => {
  const navigate = useNavigate()
  const { register: registerUser, isLoading: authLoading } = useAuthStore()
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm({
    resolver: zodResolver(registerSchema),
    mode: 'onBlur',
    reValidateMode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: '',
    },
  })

  const onError = (errors) => {
    console.log('Validation errors:', errors)
    // Show first error as toast
    const firstError = Object.values(errors)[0]
    if (firstError?.message) {
      toast.error(firstError.message)
    }
  }

  const onSubmit = async (data) => {
    console.log('✅ Form validation passed! Data:', data)
    setIsLoading(true)
    
    try {
      // Trim and normalize data
      const normalizedData = {
        name: String(data.name || '').trim(),
        email: String(data.email || '').trim().toLowerCase(),
        password: String(data.password || ''),
        role: String(data.role || ''),
      }

      console.log('📝 Normalized data:', normalizedData)

      console.log('💾 Registering user with Firebase...')
      const result = await registerUser(normalizedData)
      console.log('📦 Registration result:', result)

      if (result && result.success) {
        // Reset loading state immediately
        setIsLoading(false)
        
        // Show success message
        toast.success('Kayıt başarılı! Giriş yapabilirsiniz.', {
          autoClose: 2000,
        })
        
        // Navigate immediately - toast will still be visible
        // Auth state is already cleared by registerUser function
        navigate('/login', { replace: true })
      } else {
        // Set form error for email if it's a duplicate
        if (result?.error?.includes('zaten kullanılıyor') || result?.error?.includes('already-in-use')) {
          setError('email', {
            type: 'manual',
            message: result.error,
          })
        }
        toast.error(result?.error || 'Kayıt başarısız. Lütfen tekrar deneyin.')
        setIsLoading(false)
      }
    } catch (error) {
      console.error('❌ Registration error:', error)
      toast.error('Bir hata oluştu. Lütfen tekrar deneyin.')
      setIsLoading(false)
    }
  }

  // Show loading if auth is initializing
  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Yükleniyor...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary/10 to-secondary/10 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex items-center justify-center mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <span className="text-2xl font-bold">M</span>
            </div>
          </div>
          <CardTitle className="text-2xl text-center">Kayıt Ol</CardTitle>
          <CardDescription className="text-center">
            MyDentista'ya hoş geldiniz
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit, onError)} className="space-y-4" noValidate>
            <div className="space-y-2">
              <Label htmlFor="name">Ad Soyad *</Label>
              <input
                id="name"
                type="text"
                {...register('name')}
                placeholder="Ad Soyad"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <input
                id="email"
                type="email"
                {...register('email')}
                placeholder="email@example.com"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
              {errors.email && (
                <p className="text-sm text-destructive">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Kullanıcı Türü *</Label>
              <select
                id="role"
                {...register('role')}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">Kullanıcı türü seçin</option>
                {Object.entries(ROLE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              {errors.role && (
                <p className="text-sm text-destructive">{errors.role.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Şifre *</Label>
              <input
                id="password"
                type="password"
                {...register('password')}
                placeholder="••••••••"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
              {errors.password && (
                <p className="text-sm text-destructive">{errors.password.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Şifre Tekrar *</Label>
              <input
                id="confirmPassword"
                type="password"
                {...register('confirmPassword')}
                placeholder="••••••••"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
              {errors.confirmPassword && (
                <p className="text-sm text-destructive">{errors.confirmPassword.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Kaydediliyor...' : 'Kayıt Ol'}
            </Button>
          </form>

          <div className="mt-4 text-center text-sm">
            <span className="text-muted-foreground">Zaten hesabınız var mı? </span>
            <Link to="/login" className="text-primary hover:underline">
              Giriş Yap
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

