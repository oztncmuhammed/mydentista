import { Navigate } from 'react-router-dom'
import useAuthStore from '../store/authStore'
import { USER_ROLES } from '../utils/constants'
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card'
import { AlertCircle } from 'lucide-react'

export const RouteGuard = ({ children, allowedRoles, fallbackPath = '/' }) => {
  const { user, hasAnyRole } = useAuthStore()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (!hasAnyRole(allowedRoles)) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              <CardTitle>Erişim Reddedildi</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Bu sayfaya erişim yetkiniz bulunmamaktadır.
            </p>
            <div className="mt-4">
              <a
                href={fallbackPath}
                className="text-primary hover:underline"
              >
                Ana sayfaya dön
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return children
}

