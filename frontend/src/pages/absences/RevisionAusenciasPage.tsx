import { useState, useEffect } from 'react'
import { AppLayout } from '@/components/app-layout'
import { useAuth } from '@/lib/auth-context'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { DataTable } from '@/components/data-table'
import { StatusBadge } from '@/components/status-badge'
import { absencesApi, usersApi } from '@/services/api'
import { Check, X, Filter, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import type { UserRole } from '@/lib/types'

const ALLOWED_ROLES: UserRole[] = ['jefe', 'admin']

const tipoLabels: Record<string, string> = {
  permiso_personal: 'Permiso Personal',
  medico: 'Médico',
  capacitacion: 'Capacitación',
  otro: 'Otro',
}

export default function RevisionAusenciasPage() {
  const { currentUser } = useAuth()
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [statusFilter, setStatusFilter] = useState('todos')
  const [colaboradorFilter, setColaboradorFilter] = useState('todos')
  const [rejectModalOpen, setRejectModalOpen] = useState(false)
  const [selectedAusencia, setSelectedAusencia] = useState<number | null>(null)
  const [rejectReason, setRejectReason] = useState('')
  const [ausencias, setAusencias] = useState<any[]>([])
  const [colaboradores, setColaboradores] = useState<any[]>([])
  const [actionLoading, setActionLoading] = useState(false)

  // Cargar solicitudes pendientes y usuarios
  useEffect(() => {
    absencesApi.getPending()
      .then(({ data }) => setAusencias(Array.isArray(data) ? data : []))
      .catch(() => setAusencias([]))

    usersApi.getAll()
      .then(({ data }) => {
        const list = Array.isArray(data) ? data : []
        setColaboradores(list.filter((u: any) =>
          (u.Rol?.NombreRol || '').toLowerCase() === 'colaborador'
        ))
      })
      .catch(() => setColaboradores([]))
  }, [])

  if (!currentUser) return null

  // Filtrado local
  let filtered = [...ausencias]
  if (statusFilter !== 'todos') {
    filtered = filtered.filter((a) => {
      const estado = (a.EstadoAprobacion || '').toLowerCase()
      return estado === statusFilter
    })
  }
  if (colaboradorFilter !== 'todos') {
    filtered = filtered.filter((a) => String(a.IdUsuario) === colaboradorFilter)
  }
  if (dateFrom) {
    filtered = filtered.filter((a) => {
      const f = a.FechaAusencia ? new Date(a.FechaAusencia).toISOString().split('T')[0] : ''
      return f >= dateFrom
    })
  }
  if (dateTo) {
    filtered = filtered.filter((a) => {
      const f = a.FechaAusencia ? new Date(a.FechaAusencia).toISOString().split('T')[0] : ''
      return f <= dateTo
    })
  }

  const handleApprove = async (id: number) => {
    setActionLoading(true)
    try {
      await absencesApi.approve(id)
      toast.success(`Solicitud #${id} aprobada correctamente`)
      // Refrescar
      const { data } = await absencesApi.getPending()
      setAusencias(Array.isArray(data) ? data : [])
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Error al aprobar solicitud')
    } finally {
      setActionLoading(false)
    }
  }

  const handleReject = (id: number) => {
    setSelectedAusencia(id)
    setRejectModalOpen(true)
  }

  const confirmReject = async () => {
    if (!rejectReason.trim()) {
      toast.error('Debe ingresar un motivo de rechazo')
      return
    }
    if (!selectedAusencia) return
    setActionLoading(true)
    try {
      await absencesApi.reject(selectedAusencia, rejectReason)
      toast.success(`Solicitud #${selectedAusencia} rechazada`)
      setRejectModalOpen(false)
      setRejectReason('')
      setSelectedAusencia(null)
      // Refrescar
      const { data } = await absencesApi.getPending()
      setAusencias(Array.isArray(data) ? data : [])
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Error al rechazar solicitud')
    } finally {
      setActionLoading(false)
    }
  }

  const columns = [
    {
      key: 'colaborador', header: 'Colaborador',
      render: (i: any) => i.Usuario?.NombreCompleto || '-'
    },
    {
      key: 'fechaSolicitud', header: 'Solicitud',
      render: (i: any) => i.FechaSolicitud ? new Date(i.FechaSolicitud).toLocaleDateString('es-ES') : '-'
    },
    {
      key: 'fechaAusencia', header: 'Fecha Ausencia',
      render: (i: any) => i.FechaAusencia ? new Date(i.FechaAusencia).toLocaleDateString('es-ES') : '-'
    },
    {
      key: 'tipo', header: 'Tipo',
      render: (i: any) => tipoLabels[i.TipoAusencia] || i.TipoAusencia || '-'
    },
    { key: 'horas', header: 'Horas', render: (i: any) => `${i.TotalHoras || 0}h` },
    {
      key: 'motivo', header: 'Motivo',
      render: (i: any) => <span className="max-w-xs truncate block">{i.Motivo || '-'}</span>
    },
    {
      key: 'estado', header: 'Estado',
      render: (i: any) => {
        const estado = (i.EstadoAprobacion || 'Pendiente').toLowerCase()
        return <StatusBadge variant={estado}>{i.EstadoAprobacion}</StatusBadge>
      }
    },
    {
      key: 'acciones', header: 'Acciones',
      render: (i: any) => (i.EstadoAprobacion || '').toLowerCase() === 'pendiente' ? (
        <div className="flex gap-2">
          <Button
            size="sm"
            className="bg-emerald-600 hover:bg-emerald-700 h-8 w-8 p-0"
            onClick={() => handleApprove(i.IdAusencia)}
            disabled={actionLoading}
          >
            {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
          </Button>
          <Button
            size="sm"
            variant="destructive"
            className="h-8 w-8 p-0"
            onClick={() => handleReject(i.IdAusencia)}
            disabled={actionLoading}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : <span className="text-muted-foreground text-sm">—</span>,
    },
  ]

  const pendingCount = filtered.filter(a => (a.EstadoAprobacion || '').toLowerCase() === 'pendiente').length

  return (
    <AppLayout title="Revisión de Ausencias" allowedRoles={ALLOWED_ROLES}>
      <div className="space-y-6">
        {/* Filtros */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Filter className="h-5 w-5"/> Filtros</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Field><FieldLabel>Desde</FieldLabel><Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} /></Field>
              <Field><FieldLabel>Hasta</FieldLabel><Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} /></Field>
              <Field>
                <FieldLabel>Estado</FieldLabel>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos</SelectItem>
                    <SelectItem value="pendiente">Pendiente</SelectItem>
                    <SelectItem value="aprobado">Aprobado</SelectItem>
                    <SelectItem value="rechazado">Rechazado</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel>Colaborador</FieldLabel>
                <Select value={colaboradorFilter} onValueChange={setColaboradorFilter}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos</SelectItem>
                    {colaboradores.map((c: any) => (
                      <SelectItem key={c.IdUsuario} value={String(c.IdUsuario)}>
                        {c.NombreCompleto}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>
          </CardContent>
        </Card>

        {/* Tabla */}
        <Card>
          <CardHeader>
            <CardTitle>Solicitudes de Ausencia</CardTitle>
            <CardDescription>{filtered.length} solicitudes · {pendingCount} pendientes</CardDescription>
          </CardHeader>
          <CardContent><DataTable data={filtered} columns={columns} pageSize={10} /></CardContent>
        </Card>
      </div>

      {/* Modal de Rechazo */}
      <Dialog open={rejectModalOpen} onOpenChange={setRejectModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rechazar Solicitud</DialogTitle>
            <DialogDescription>Ingrese el motivo del rechazo para notificar al colaborador.</DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field>
              <FieldLabel>Motivo de rechazo</FieldLabel>
              <Textarea placeholder="Ingrese el motivo..." value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} rows={4} />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectModalOpen(false)}>Cancelar</Button>
            <Button variant="destructive" onClick={confirmReject} disabled={actionLoading}>
              {actionLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Confirmar Rechazo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  )
}
