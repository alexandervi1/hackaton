import { useEffect, useState } from 'react'
import { AppLayout } from '@/components/app-layout'
import { useAuth } from '@/lib/auth-context'
import { StatsCard } from '@/components/stats-card'
import { StatusBadge } from '@/components/status-badge'
import { DataTable } from '@/components/data-table'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { attendanceApi, absencesApi } from '@/services/api'
import { Calendar, Clock, CheckCircle, CalendarOff } from 'lucide-react'

export default function ColaboradorDashboard() {
  const { currentUser } = useAuth()
  const [asistencias, setAsistencias] = useState<any[]>([])
  const [ausencias, setAusencias] = useState<any[]>([])
  const [todayRecord, setTodayRecord] = useState<any>(null)

  useEffect(() => {
    attendanceApi.getHistory(1, 10)
      .then(({ data }) => setAsistencias(Array.isArray(data) ? data : data?.data || []))
      .catch(() => setAsistencias([]))

    attendanceApi.getToday()
      .then(({ data }) => setTodayRecord(data || null))
      .catch(() => setTodayRecord(null))

    absencesApi.getHistory()
      .then(({ data }) => setAusencias(Array.isArray(data) ? data : []))
      .catch(() => setAusencias([]))
  }, [])

  if (!currentUser) return null

  const horasUsadas = ausencias
    .filter((a) => (a.EstadoAprobacion || '').toLowerCase() === 'aprobado')
    .reduce((sum, a) => sum + (a.TotalHoras || 0), 0)

  const lastIngreso = todayRecord
    ? new Date(todayRecord.FechaHoraIngreso).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
    : asistencias.length > 0
      ? new Date(asistencias[0].FechaHoraIngreso).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
      : '-'

  const asistenciaColumns = [
    {
      key: 'fecha', header: 'Fecha',
      render: (i: any) => new Date(i.FechaHoraIngreso).toLocaleDateString('es-ES')
    },
    {
      key: 'horaIngreso', header: 'Ingreso',
      render: (i: any) => i.FechaHoraIngreso
        ? new Date(i.FechaHoraIngreso).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
        : '-'
    },
    {
      key: 'horaSalida', header: 'Salida',
      render: (i: any) => i.FechaHoraSalida
        ? new Date(i.FechaHoraSalida).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
        : '-'
    },
    {
      key: 'modalidad', header: 'Modalidad',
      render: (i: any) => i.Modalidad || '-'
    },
    {
      key: 'puntualidad', header: 'Puntualidad',
      render: (i: any) => {
        const estado = i.EstadoPuntualidad || 'Puntual'
        const variant = estado === 'Puntual' ? 'puntual' : 'tardanza'
        return <StatusBadge variant={variant}>{estado}</StatusBadge>
      }
    },
  ]

  const ausenciaColumns = [
    {
      key: 'fechaAusencia', header: 'Fecha',
      render: (i: any) => i.FechaAusencia ? new Date(i.FechaAusencia).toLocaleDateString('es-ES') : '-'
    },
    {
      key: 'tipo', header: 'Tipo',
      render: (i: any) => (i.TipoAusencia || '').replace('_', ' ')
    },
    { key: 'horas', header: 'Horas', render: (i: any) => `${i.TotalHoras || 0}h` },
    {
      key: 'estado', header: 'Estado',
      render: (i: any) => {
        const estado = (i.EstadoAprobacion || 'Pendiente').toLowerCase()
        return <StatusBadge variant={estado}>{i.EstadoAprobacion}</StatusBadge>
      }
    },
  ]

  return (
    <AppLayout title="Mi Dashboard" allowedRoles={['colaborador']}>
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatsCard title="Días trabajados" value={asistencias.length} icon={<Calendar className="h-5 w-5"/>} description="este mes" />
          <StatsCard title="Horas de ausencia" value={`${horasUsadas}h / 6h`} icon={<CalendarOff className="h-5 w-5"/>} description="aprobadas" />
          <StatsCard title="Estado hoy" value={todayRecord ? 'Presente' : 'Sin registro'} icon={<CheckCircle className="h-5 w-5"/>} />
          <StatsCard title="Último ingreso" value={lastIngreso} icon={<Clock className="h-5 w-5"/>} />
        </div>
        <Card>
          <CardHeader><CardTitle>Asistencias Recientes</CardTitle><CardDescription>Últimos 5 registros</CardDescription></CardHeader>
          <CardContent><DataTable data={asistencias.slice(0, 5)} columns={asistenciaColumns} pageSize={5} /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Mis Ausencias Recientes</CardTitle></CardHeader>
          <CardContent><DataTable data={ausencias.slice(0, 5)} columns={ausenciaColumns} pageSize={5} /></CardContent>
        </Card>
      </div>
    </AppLayout>
  )
}
