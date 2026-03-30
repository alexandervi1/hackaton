import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/lib/auth-context'
import { AppSidebar } from '@/components/app-sidebar'
import { TopBar } from '@/components/top-bar'
import type { UserRole } from '@/lib/types'

interface AppLayoutProps {
  children: React.ReactNode
  title: string
  allowedRoles: UserRole[]
}

export function AppLayout({ children, title, allowedRoles }: AppLayoutProps) {
  const { currentUser, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/', { replace: true })
      return
    }
    if (currentUser && !allowedRoles.includes(currentUser.role)) {
      navigate('/403', { replace: true })
    }
  }, [isAuthenticated, currentUser, allowedRoles, navigate])

  if (!isAuthenticated || !currentUser) return null
  if (!allowedRoles.includes(currentUser.role)) return null

  return (
    <div className="min-h-screen bg-background">
      <AppSidebar />
      <div className="ml-64">
        <TopBar title={title} />
        <main className="p-6">{children}</main>
      </div>
    </div>
  )
}
