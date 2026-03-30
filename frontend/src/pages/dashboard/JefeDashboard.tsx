import { useEffect, useState } from 'react'
import { AppLayout } from '@/components/app-layout'
import { useAuth } from '@/lib/auth-context'
import { StatsCard } from '@/components/stats-card'
import { DataTable } from '@/components/data-table'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { absencesApi } from '@/services/api'
import { Users, ClipboardList, CheckCircle, XCircle } from 'lucide-react'
import { toast } from 'sonner'

export default function JefeDashboard() {
  const { currentUser } = useAuth()
  const [pendientes, setPendientes] = useState<any[]>([])
  const [stats, setStats] = useState({ aprobadas: 0, rechazadas: 0, colaboradores: 0 })

  useEffect(() => {
    absencesApi.getPending()
      .then(({ data }) => {
        const list = Array.isArray(data) ? data : []
        setPendientes(list.filter((a: any) => (a.EstadoAprobacion || '').toLowerCase() === 'pendiente'))
        setStats({
          aprobadas: list.filter((a: any) => (a.EstadoAprobacion || '').toLowerCase() === 'aprobado').length,
          rechazadas: list.filter((a: any) => (a.EstadoAprobacion || '').toLowerCase() === 'rechazado').length,
          colaboradores: new Set(list.map((a: any) => a.IdUsuario)).size,
        })
      })
      .catch(() => setPendientes([]))
  }, [])

  if (!currentUser) return null

  const handleApprove = async (id: number) => {
    try {
      await absencesApi.approve(id)
      toast.success('Solicitud aprobada')
      setPendientes((prev) => prev.filter((a) => a.IdAusencia !== id))
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Error al aprobar')
    }
  }

  const handleReject = async (id: number) => {
    try {
      await absencesApi.reject(id, 'Rechazado por el jefe desde dashboard')
      toast.success('Solicitud rechazada')
      setPendientes((prev) => prev.filter((a) => a.IdAusencia !== id))
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Error al rechazar')
    }
  }

  const pendientesColumns = [
    {
      key: 'colaborador', header: 'Colaborador',
      render: (i: any) => i.Usuario?.NombreCompleto || '-'
    },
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
      key: 'acciones', header: 'Acciones', render: (i: any) => (
        <div className="flex gap-2">
          <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 h-8 px-3"
            onClick={() => handleApprove(i.IdAusencia)}>
            <CheckCircle className="h-3 w-3 mr-1"/> Aprobar
          </Button>
          <Button size="sm" variant="destructive" className="h-8 px-3"
            onClick={() => handleReject(i.IdAusencia)}>
            <XCircle className="h-3 w-3 mr-1"/> Rechazar
          </Button>
        </div>
      )
    },
  ]

  return (
    <AppLayout title="Dashboard — Jefe Directo" allowedRoles={['jefe']}>
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-4">
          <StatsCard title="Pendientes" value={pendientes.length} icon={<ClipboardList className="h-5 w-5"/>} />
          <StatsCard title="Aprobadas" value={stats.aprobadas} icon={<CheckCircle className="h-5 w-5"/>} description="este mes" />
          <StatsCard title="Rechazadas" value={stats.rechazadas} icon={<XCircle className="h-5 w-5"/>} description="este mes" />
          <StatsCard title="Colaboradores" value={stats.colaboradores} icon={<Users className="h-5 w-5"/>} description="a tu cargo" />
        </div>
        <Card>
          <CardHeader><CardTitle>Solicitudes Pendientes</CardTitle><CardDescription>Requieren tu revisión</CardDescription></CardHeader>
          <CardContent><DataTable data={pendientes} columns={pendientesColumns} pageSize={5} /></CardContent>
        </Card>
      </div>
    </AppLayout>
  )
}
