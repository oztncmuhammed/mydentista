import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Calendar,
  Users,
  FileText,
  BarChart3,
  Settings,
  LogOut,
  UserCheck,
  DollarSign,
  Building2,
} from 'lucide-react'
import { cn } from '../../utils/cn'
import useAuthStore from '../../store/authStore'

const menuItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'dentist', 'receptionist', 'assistant'] },
  { path: '/appointments', label: 'Randevular', icon: Calendar, roles: ['admin', 'dentist', 'receptionist', 'assistant'] },
  { path: '/patients', label: 'Hastalar', icon: Users, roles: ['admin', 'dentist'] }, // Resepsiyonist hastalar sayfasına erişemez
  { path: '/my-patients', label: 'Hastalarım', icon: Users, roles: ['dentist'] }, // Sadece diş hekimi - kendi hastaları
  { path: '/treatment-plans', label: 'Tedavi Planları', icon: FileText, roles: ['dentist'] }, // Sadece diş hekimi
  { path: '/treatments', label: 'Tedaviler', icon: FileText, roles: ['admin', 'dentist'] },
  { path: '/staff', label: 'Personel', icon: UserCheck, roles: ['admin'] }, // Sadece admin
  { path: '/financial', label: 'Finansal', icon: DollarSign, roles: ['admin'] }, // Sadece admin
  { path: '/rooms', label: 'Odalar', icon: Building2, roles: ['admin'] }, // Sadece admin
  { path: '/reports', label: 'Raporlar', icon: BarChart3, roles: ['admin', 'dentist', 'receptionist'] }, // Resepsiyonist raporları görebilir
  { path: '/settings', label: 'Ayarlar', icon: Settings, roles: ['admin', 'dentist', 'receptionist', 'assistant'] },
]

export const Sidebar = () => {
  const { user, logout, hasAnyRole, getRoleLabel } = useAuthStore()

  // Debug: Log user role and menu visibility
  if (user) {
    console.log("Sidebar: Current user role:", user.role);
    console.log("Sidebar: User object:", user);
  }

  const visibleItems = menuItems.filter((item) => {
    const hasAccess = hasAnyRole(item.roles);
    if (user) {
      console.log(`Sidebar: Menu item "${item.label}" - hasAccess: ${hasAccess}, required roles:`, item.roles, "user role:", user.role);
    }
    return hasAccess;
  })

  console.log("Sidebar: Visible menu items:", visibleItems.map(item => item.label));

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r bg-card hidden lg:block">
      <div className="flex h-full flex-col">
        <div className="flex h-16 items-center border-b px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <span className="text-lg font-bold">M</span>
            </div>
            <span className="text-lg font-semibold">MyDentista</span>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-4">
          {visibleItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                  )
                }
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t p-4">
          <div className="mb-2 flex items-center gap-3 px-3 py-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
              <span className="text-sm font-semibold">
                {user?.name?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="truncate text-sm font-medium">{user?.name}</p>
              <p className="truncate text-xs text-muted-foreground">{getRoleLabel()}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            <LogOut className="h-5 w-5" />
            <span>Çıkış Yap</span>
          </button>
        </div>
      </div>
    </aside>
  )
}

