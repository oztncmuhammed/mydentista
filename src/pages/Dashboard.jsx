import { AdminDashboard } from '../components/dashboard/AdminDashboard'
import { DentistDashboard } from '../components/dashboard/DentistDashboard'
import { ReceptionistDashboard } from '../components/dashboard/ReceptionistDashboard'
import { AssistantDashboard } from '../components/dashboard/AssistantDashboard'
import useAuthStore from '../store/authStore'
import { USER_ROLES } from '../utils/constants'

export const Dashboard = () => {
  const { user } = useAuthStore()

  // Role-based dashboard rendering
  if (user?.role === USER_ROLES.ADMIN) {
    return <AdminDashboard />
  } else if (user?.role === USER_ROLES.DENTIST) {
    return <DentistDashboard />
  } else if (user?.role === USER_ROLES.RECEPTIONIST) {
    return <ReceptionistDashboard />
  } else if (user?.role === USER_ROLES.ASSISTANT) {
    return <AssistantDashboard />
  }

  // Default fallback
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Hoş geldiniz, {user?.name}
        </p>
      </div>
    </div>
  )
}

