import { useState, useEffect } from 'react'
import { AppLayout } from '@/components/app-layout'
import { useAuth } from '@/lib/auth-context'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { DataTable } from '@/components/data-table'
import { StatusBadge } from '@/components/status-badge'
import { absencesApi } from '@/services/api'
import { AlertTriangle, Info, Send, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

const tipoLabels: Record<string, string> = {
  permiso_personal: 'Permiso Personal',
  medico: 'Médico',
  capacitacion: 'Capacitación',
  otro: 'Otro',
}

const LIMITE_HORAS_DIA = 6

export default function MisAusenciasPage() {
  const { currentUser } = useAuth()
  const [fecha, setFecha] = useState('')
  const [horaInicio, setHoraInicio] = useState('')
  const [horaFin, setHoraFin] = useState('')
  const [tipo, setTipo] = useState('')
  const [motivo, setMotivo] = useState('')
  const [ausencias, setAusencias] = useState<any[]>([])
  const [submitting, setSubmitting] = useState(false)

  // Cargar historial real desde la API
  useEffect(() => {
    absencesApi.getHistory()
      .then(({ data }) => {
        setAusencias(Array.isArray(data) ? data : [])
      })
      .catch(() => setAusencias([]))
  }, [])

  if (!currentUser) return null

  const calcularHoras = (): number => {
    if (!horaInicio || !horaFin) return 0
    const [sh, sm] = horaInicio.split(':').map(Number)
    const [eh, em] = horaFin.split(':').map(Number)
    return Math.max(0, (eh * 60 + em - sh * 60 - sm) / 60)
  }

  // Validación ACUMULADA — suma ausencias aprobadas + pendientes del mismo día
  const horasYaUsadasEnFecha = (): number => {
    if (!fecha) return 0
    return ausencias
      .filter(
        (a) => {
          const fechaAusencia = a.FechaAusencia
            ? new Date(a.FechaAusencia).toISOString().split('T')[0]
            : a.fechaAusencia
          return (
            fechaAusencia === fecha &&
            (a.EstadoAprobacion === 'Pendiente' || a.EstadoAprobacion === 'Aprobado' ||
             a.estado === 'aprobado' || a.estado === 'pendiente')
          )
        }
      )
      .reduce((sum, a) => sum + (a.TotalHoras || a.horas || 0), 0)
  }

  const horasNuevaSolicitud = calcularHoras()
  const horasAcumuladas = horasYaUsadasEnFecha()
  const totalDelDia = horasAcumuladas + horasNuevaSolicitud
  const exceedsLimit = totalDelDia > LIMITE_HORAS_DIA

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (exceedsLimit) {
      toast.error(`Límite diario de ${LIMITE_HORAS_DIA}h superado. Ya tienes ${horasAcumuladas}h en ese día.`)
      return
    }

    setSubmitting(true)
    try {
      await absencesApi.create({
        FechaAusencia: fecha,
        HoraInicio: horaInicio,
        HoraFin: horaFin,
        TipoAusencia: tipo,
        Motivo: motivo,
      })

      toast.success('Solicitud de ausencia enviada. Quedará en estado Pendiente hasta ser revisada por tu jefe.')

      // Refrescar historial
      const { data } = await absencesApi.getHistory()
      setAusencias(Array.isArray(data) ? data : [])

      // Limpiar formulario
      setFecha('')
      setHoraInicio('')
      setHoraFin('')
      setTipo('')
      setMotivo('')
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Error al enviar solicitud'
      toast.error(typeof msg === 'string' ? msg : JSON.stringify(msg))
    } finally {
      setSubmitting(false)
    }
  }

  const columns = [
    {
      key: 'fechaSolicitud', header: 'Fecha Solicitud',
      render: (i: any) => i.FechaSolicitud
        ? new Date(i.FechaSolicitud).toLocaleDateString('es-ES')
        : i.fechaSolicitud || '-'
    },
    {
      key: 'fechaAusencia', header: 'Fecha Ausencia',
      render: (i: any) => i.FechaAusencia
        ? new Date(i.FechaAusencia).toLocaleDateString('es-ES')
        : i.fechaAusencia || '-'
    },
    {
      key: 'tipo', header: 'Tipo',
      render: (i: any) => tipoLabels[i.TipoAusencia || i.tipo] || i.TipoAusencia || i.tipo || '-'
    },
    {
      key: 'horas', header: 'Horas',
      render: (i: any) => `${i.TotalHoras || i.horas || 0}h`
    },
    {
      key: 'estado', header: 'Estado',
      render: (i: any) => {
        const estado = (i.EstadoAprobacion || i.estado || 'pendiente').toLowerCase()
        return <StatusBadge variant={estado}>{i.EstadoAprobacion || i.estado}</StatusBadge>
      }
    },
    {
      key: 'motivoRechazo', header: 'Motivo Rechazo',
      render: (i: any) => i.MotivoRechazo || i.motivoRechazo || '-'
    },
  ]

  return (
    <AppLayout title="Mis Ausencias" allowedRoles={['colaborador']}>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Nueva Solicitud de Ausencia</CardTitle>
            <CardDescription>Máximo {LIMITE_HORAS_DIA} horas acumuladas por día (aprobadas + pendientes)</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit}>
              <FieldGroup>
                <div className="grid gap-4 md:grid-cols-3">
                  <Field>
                    <FieldLabel htmlFor="fecha">Fecha de ausencia</FieldLabel>
                    <Input id="fecha" type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} required />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="horaInicio">Hora inicio</FieldLabel>
                    <Input id="horaInicio" type="time" value={horaInicio} onChange={(e) => setHoraInicio(e.target.value)} required />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="horaFin">Hora fin</FieldLabel>
                    <Input id="horaFin" type="time" value={horaFin} onChange={(e) => setHoraFin(e.target.value)} required />
                  </Field>
                </div>
                <Field>
                  <FieldLabel>Tipo de ausencia</FieldLabel>
                  <Select value={tipo} onValueChange={setTipo} required>
                    <SelectTrigger><SelectValue placeholder="Seleccione un tipo" /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(tipoLabels).map(([v, l]) => (
                        <SelectItem key={v} value={v}>{l}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel htmlFor="motivo">Motivo</FieldLabel>
                  <Textarea id="motivo" placeholder="Describa el motivo..." value={motivo} onChange={(e) => setMotivo(e.target.value)} required rows={3} />
                </Field>

                {/* Resumen de horas */}
                {horasNuevaSolicitud > 0 && (
                  <div className="rounded-lg bg-muted p-3 space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Esta solicitud:</span>
                      <span className="font-medium">{horasNuevaSolicitud.toFixed(1)}h</span>
                    </div>
                    {horasAcumuladas > 0 && (
                      <div className="flex justify-between text-muted-foreground">
                        <span>Ya registradas ese día:</span>
                        <span>{horasAcumuladas.toFixed(1)}h</span>
                      </div>
                    )}
                    <div className={`flex justify-between font-bold ${exceedsLimit ? 'text-destructive' : 'text-emerald-700'}`}>
                      <span>Total acumulado:</span>
                      <span>{totalDelDia.toFixed(1)}h / {LIMITE_HORAS_DIA}h</span>
                    </div>
                  </div>
                )}

                {/* Alerta acumulada */}
                {exceedsLimit && (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      Límite diario de {LIMITE_HORAS_DIA}h superado. Ya tienes {horasAcumuladas}h registradas (aprobadas o pendientes) para ese día.
                    </AlertDescription>
                  </Alert>
                )}

                {!exceedsLimit && horasAcumuladas > 0 && horasNuevaSolicitud > 0 && (
                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      Quedarán {(LIMITE_HORAS_DIA - totalDelDia).toFixed(1)}h disponibles para ese día.
                    </AlertDescription>
                  </Alert>
                )}

                <Button type="submit" disabled={exceedsLimit || !tipo || horasNuevaSolicitud === 0 || submitting}>
                  {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                  {submitting ? 'Enviando...' : 'Solicitar Permiso'}
                </Button>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Historial de Ausencias</CardTitle></CardHeader>
          <CardContent><DataTable data={ausencias} columns={columns} pageSize={10} /></CardContent>
        </Card>
      </div>
    </AppLayout>
  )
}
