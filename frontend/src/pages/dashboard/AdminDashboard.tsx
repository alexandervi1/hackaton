import { useEffect, useState } from 'react'
import { AppLayout } from '@/components/app-layout'
import { StatsCard } from '@/components/stats-card'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { usersApi, locationsApi, absencesApi, attendanceApi } from '@/services/api'
import { Users, MapPin, ClipboardList, CheckCircle, Clock } from 'lucide-react'

export default function AdminDashboard() {
  const [totalUsers, setTotalUsers] = useState(0)
  const [usersByRole, setUsersByRole] = useState<Record<string, number>>({})
  const [presentesHoy, setPresentesHoy] = useState(0)
  const [todayAttendances, setTodayAttendances] = useState<any[]>([])
  const [pendientes, setPendientes] = useState(0)
  const [ubicacionesActivas, setUbicacionesActivas] = useState(0)
  const [totalRegistros, setTotalRegistros] = useState(0)

  useEffect(() => {
    // Usuarios
    usersApi.getAll()
      .then(({ data }) => {
        const list = Array.isArray(data) ? data : []
        setTotalUsers(list.length)
        const roles: Record<string, number> = {}
        list.forEach((u: any) => {
          const rolName = (u.Rol?.NombreRol || 'Sin Rol').toLowerCase()
          roles[rolName] = (roles[rolName] || 0) + 1
        })
        setUsersByRole(roles)
      })
      .catch(() => {})

    // Ubicaciones
    locationsApi.getAll()
      .then(({ data }) => {
        const list = Array.isArray(data) ? data : []
        setUbicacionesActivas(list.filter((u: any) => u.Estado).length)
      })
      .catch(() => {})

    // Ausencias pendientes
    absencesApi.getPending()
      .then(({ data }) => {
        const list = Array.isArray(data) ? data : []
        setPendientes(list.filter((a: any) => (a.EstadoAprobacion || '').toLowerCase() === 'pendiente').length)
      })
      .catch(() => {})

    // Asistencias
    attendanceApi.getHistory(1, 50)
      .then(({ data }) => {
        const list = Array.isArray(data) ? data : data?.data || []
        setTotalRegistros(list.length)
        const today = new Date().toISOString().split('T')[0]
        const todayList = list.filter((a: any) =>
          new Date(a.FechaHoraIngreso).toISOString().split('T')[0] === today
        )
        setPresentesHoy(todayList.length)
        setTodayAttendances(todayList)
      })
      .catch(() => {})
  }, [])

  return (
    <AppLayout title="Dashboard — Administrador" allowedRoles={['admin']}>
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <StatsCard title="Total usuarios" value={totalUsers} icon={<Users className="h-5 w-5"/>} />
          <StatsCard title="Presentes hoy" value={presentesHoy} icon={<CheckCircle className="h-5 w-5"/>} />
          <StatsCard title="Ausencias pendientes" value={pendientes} icon={<ClipboardList className="h-5 w-5"/>} />
          <StatsCard title="Ubicaciones activas" value={ubicacionesActivas} icon={<MapPin className="h-5 w-5"/>} />
          <StatsCard title="Registros del mes" value={totalRegistros} icon={<Clock className="h-5 w-5"/>} />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>Usuarios por Rol</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {Object.entries(usersByRole).map(([role, count]) => (
                <div key={role} className="flex justify-between text-sm">
                  <span className="capitalize">{role}</span>
                  <span className="font-semibold">{count}</span>
                </div>
              ))}
              {Object.keys(usersByRole).length === 0 && (
                <p className="text-sm text-muted-foreground">Cargando...</p>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Asistencias de Hoy</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {todayAttendances.map((a: any) => (
                <div key={a.IdAsistencia} className="flex justify-between text-sm">
                  <span>{a.Usuario?.NombreCompleto || `Usuario #${a.IdUsuario}`}</span>
                  <span className="text-muted-foreground">
                    {new Date(a.FechaHoraIngreso).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
              {todayAttendances.length === 0 && (
                <p className="text-sm text-muted-foreground">Sin asistencias hoy</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  )
}
