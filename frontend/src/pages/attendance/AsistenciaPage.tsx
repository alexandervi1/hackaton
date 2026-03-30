import { useState, useEffect } from 'react'
import { AppLayout } from '@/components/app-layout'
import { useAuth } from '@/lib/auth-context'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/data-table'
import { StatusBadge } from '@/components/status-badge'
import { GPSBanner } from '@/components/gps-banner'
import { attendanceApi, locationsApi } from '@/services/api'
import { haversineDistance } from '@/utils/haversine'
import { MapPin, LogIn, LogOut, Clock, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import type { UserRole } from '@/lib/types'

const ALLOWED_ROLES: UserRole[] = ['colaborador', 'admin']

export default function AsistenciaPage() {
  const { currentUser } = useAuth()
  const [currentCoords, setCurrentCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [distance, setDistance] = useState<number | null>(null)
  const [gpsLoading, setGpsLoading] = useState(true)
  const [gpsError, setGpsError] = useState<string | null>(null)
  const [checkedIn, setCheckedIn] = useState(false)
  const [entryTime, setEntryTime] = useState<string | null>(null)
  const [exitTime, setExitTime] = useState<string | null>(null)
  const [ubicacion, setUbicacion] = useState<any>(null)
  const [historial, setHistorial] = useState<any[]>([])
  const [apiLoading, setApiLoading] = useState(false)

  // Cargar ubicaciones desde la API
  useEffect(() => {
    locationsApi.getAll()
      .then(({ data }) => {
        const activa = Array.isArray(data) ? data.find((u: any) => u.Estado) || data[0] : null
        setUbicacion(activa)
      })
      .catch(() => {
        // Fallback si la API no responde (para desarrollo)
        setUbicacion({
          IdUbicacion: 1,
          CodigoUbicacion: 'SEDE-001',
          Direccion: 'Sede Principal',
          Latitud: -1.6502,
          Longitud: -78.6679,
          RadioPermitido: 100,
          Sede: 'Sede Principal',
          Estado: true,
        })
      })
  }, [])

  // Cargar asistencia de hoy y historial
  useEffect(() => {
    attendanceApi.getToday()
      .then(({ data }) => {
        if (data) {
          setCheckedIn(true)
          setEntryTime(
            new Date(data.FechaHoraIngreso).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
          )
          if (data.FechaHoraSalida) {
            setExitTime(
              new Date(data.FechaHoraSalida).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
            )
          }
        }
      })
      .catch(() => { /* primera vez o sin sesión */ })

    attendanceApi.getHistory(1, 10)
      .then(({ data }) => {
        setHistorial(Array.isArray(data) ? data : data?.data || [])
      })
      .catch(() => setHistorial([]))
  }, [])

  // Geolocalización real
  useEffect(() => {
    if (!ubicacion) return
    if (!navigator.geolocation) {
      setGpsError('Geolocalización no disponible en este dispositivo')
      setGpsLoading(false)
      return
    }

    setGpsLoading(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords
        setCurrentCoords({ lat: latitude, lng: longitude })

        const dist = haversineDistance(
          latitude, longitude,
          ubicacion.Latitud || ubicacion.latitud,
          ubicacion.Longitud || ubicacion.longitud
        )
        setDistance(Math.round(dist))
        setGpsLoading(false)
      },
      (error) => {
        const messages: Record<number, string> = {
          1: 'Permiso de ubicación denegado. Habilítalo en tu navegador.',
          2: 'No se pudo determinar la ubicación.',
          3: 'Tiempo de espera agotado al obtener la ubicación.',
        }
        setGpsError(messages[error.code] || 'Error al obtener ubicación GPS')
        setGpsLoading(false)
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    )
  }, [ubicacion])

  if (!currentUser || !ubicacion) return null

  const radioPermitido = ubicacion.RadioPermitido || ubicacion.radioPermitido || 100
  const sedeNombre = ubicacion.Sede || ubicacion.sede || 'Sede'
  const isWithinRadius = distance !== null && distance <= radioPermitido

  const handleCheckIn = async () => {
    if (!isWithinRadius || !currentCoords) {
      toast.error(`Fuera del radio permitido (${distance}m > ${radioPermitido}m). No se puede registrar ingreso.`)
      return
    }
    setApiLoading(true)
    try {
      await attendanceApi.checkIn({
        IdUbicacion: ubicacion.IdUbicacion || 1,
        LatIngreso: currentCoords.lat,
        LonIngreso: currentCoords.lng,
        Modalidad: 'Presencial',
        FechaHoraIngreso: new Date().toISOString(),
      })
      const time = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
      setEntryTime(time)
      setCheckedIn(true)
      toast.success(`Ingreso registrado a las ${time} — Ubicación: ${sedeNombre}`)
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Error al registrar ingreso'
      toast.error(typeof msg === 'string' ? msg : JSON.stringify(msg))
    } finally {
      setApiLoading(false)
    }
  }

  const handleCheckOut = async () => {
    if (!currentCoords) return
    setApiLoading(true)
    try {
      await attendanceApi.checkOut({
        LatSalida: currentCoords.lat,
        LonSalida: currentCoords.lng,
      })
      const time = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
      setExitTime(time)
      toast.success(`Salida registrada a las ${time}`)
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Error al registrar salida'
      toast.error(typeof msg === 'string' ? msg : JSON.stringify(msg))
    } finally {
      setApiLoading(false)
    }
  }

  const columns = [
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

  return (
    <AppLayout title="Marcar Asistencia" allowedRoles={ALLOWED_ROLES}>
      <div className="space-y-6">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Registro de Asistencia</CardTitle>
            <CardDescription>Sede: {sedeNombre} · Radio permitido: {radioPermitido}m</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Coordenadas GPS */}
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              {gpsLoading ? (
                <span className="flex items-center gap-1"><Loader2 className="h-3 w-3 animate-spin"/> Obteniendo ubicación GPS...</span>
              ) : currentCoords ? (
                <span>Lat: {currentCoords.lat.toFixed(6)}, Lng: {currentCoords.lng.toFixed(6)}</span>
              ) : (
                <span className="text-destructive">{gpsError}</span>
              )}
            </div>

            {/* Banner GPS con distancia real Haversine */}
            {!gpsLoading && distance !== null && (
              <GPSBanner distance={distance} allowedRadius={radioPermitido} />
            )}

            {/* Botones Ingreso / Salida */}
            <div className="flex justify-center gap-4">
              <Button
                size="lg"
                className="min-w-40"
                onClick={handleCheckIn}
                disabled={gpsLoading || !isWithinRadius || checkedIn || apiLoading}
              >
                {apiLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <LogIn className="mr-2 h-5 w-5" />}
                Marcar Ingreso
              </Button>
              <Button
                size="lg"
                variant="secondary"
                className="min-w-40"
                onClick={handleCheckOut}
                disabled={!checkedIn || !!exitTime || apiLoading}
              >
                {apiLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <LogOut className="mr-2 h-5 w-5" />}
                Marcar Salida
              </Button>
            </div>

            {/* Registro del día */}
            <Card className="bg-muted/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Clock className="h-4 w-4" /> Registro de Hoy
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-xs text-muted-foreground">Hora Ingreso</p>
                    <p className="font-semibold">{entryTime || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Hora Salida</p>
                    <p className="font-semibold">{exitTime || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Distancia GPS</p>
                    <p className="font-semibold">{distance !== null ? `${distance}m` : '---'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Historial de Asistencia</CardTitle><CardDescription>Últimos 10 registros</CardDescription></CardHeader>
          <CardContent><DataTable data={historial.slice(0, 10)} columns={columns} pageSize={10} /></CardContent>
        </Card>
      </div>
    </AppLayout>
  )
}
