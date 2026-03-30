import { useAuth } from '@/lib/auth-context'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard, Clock, CalendarOff, Users, MapPin,
  CalendarClock, ClipboardList, LogOut, Building2, CheckSquare,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { StatusBadge } from '@/components/status-badge'

const roleLabels = {
  admin: 'Administrador',
  jefe: 'Jefe Directo',
  colaborador: 'Colaborador',
}

const navItems = {
  colaborador: [
    { href: '/colaborador/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/colaborador/asistencia', label: 'Marcar Asistencia', icon: Clock },
    { href: '/colaborador/ausencias', label: 'Mis Ausencias', icon: CalendarOff },
  ],
  jefe: [
    { href: '/jefe/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/jefe/ausencias', label: 'Revisión de Ausencias', icon: ClipboardList },
  ],
  // FIX #1: Admin ahora tiene acceso a Asistencia GPS y Revisión Ausencias
  admin: [
    { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/asistencia', label: 'Marcar Asistencia', icon: Clock },
    { href: '/admin/revision-ausencias', label: 'Revisión Ausencias', icon: CheckSquare },
    { href: '/admin/usuarios', label: 'Gestión Usuarios', icon: Users },
    { href: '/admin/ubicaciones', label: 'Ubicaciones', icon: MapPin },
    { href: '/admin/horarios', label: 'Horarios', icon: CalendarClock },
    { href: '/admin/asistencias', label: 'Reg. Asistencias', icon: ClipboardList },
  ],
}

export function AppSidebar() {
  const { currentUser, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  if (!currentUser) return null

  const items = navItems[currentUser.role]
  const initials = currentUser.nombre.split(' ').map((n) => n[0]).join('').slice(0, 2)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
      <div className="flex h-full flex-col">
        <div className="flex items-center gap-3 border-b border-sidebar-border px-6 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sidebar-primary">
            <Building2 className="h-6 w-6 text-sidebar-primary-foreground" />
          </div>
          <div>
            <h1 className="font-semibold text-sm">Business IT</h1>
            <p className="text-xs text-sidebar-foreground/70">Plataforma Colaborador</p>
          </div>
        </div>

        <div className="border-b border-sidebar-border px-6 py-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-sidebar-accent text-sidebar-accent-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{currentUser.nombre}</p>
              <StatusBadge
                variant={currentUser.role === 'admin' ? 'puntual' : currentUser.role === 'jefe' ? 'aprobado' : 'pendiente'}
                className="mt-1"
              >
                {roleLabels[currentUser.role]}
              </StatusBadge>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-4">
          <ul className="space-y-1">
            {items.map((item) => {
              const isActive = location.pathname === item.href
              return (
                <li key={item.href}>
                  <Link
                    to={item.href}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                        : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="border-t border-sidebar-border p-4">
          <Button
            variant="ghost"
            className="w-full justify-start text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
            onClick={handleLogout}
          >
            <LogOut className="mr-3 h-5 w-5" />
            Cerrar Sesión
          </Button>
        </div>
      </div>
    </aside>
  )
}
