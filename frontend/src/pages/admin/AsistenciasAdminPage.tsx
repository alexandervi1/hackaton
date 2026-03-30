
import { useState, useEffect } from 'react';
import { AppLayout } from '@/components/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DataTable } from '@/components/data-table';
import { StatusBadge } from '@/components/status-badge';
import { Field, FieldLabel } from '@/components/ui/field';
import { attendanceApi, usersApi, locationsApi } from '@/services/api';
import { Filter, Download, ClipboardList } from 'lucide-react';
import { toast } from 'sonner';

export default function AsistenciasAdminPage() {
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [userFilter, setUserFilter] = useState('todos');
  const [ubicacionFilter, setUbicacionFilter] = useState('todos');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [asistencias, setAsistencias] = useState<any[]>([]);
  const [colaboradores, setColaboradores] = useState<any[]>([]);
  const [ubicaciones, setUbicaciones] = useState<any[]>([]);

  useEffect(() => {
    attendanceApi.getHistory(1, 100)
      .then(({ data }) => setAsistencias(Array.isArray(data) ? data : data?.data || []))
      .catch(() => setAsistencias([]));

    usersApi.getAll()
      .then(({ data }) => {
        const list = Array.isArray(data) ? data : [];
        setColaboradores(list.filter((u: any) =>
          (u.Rol?.NombreRol || '').toLowerCase() === 'colaborador'
        ));
      })
      .catch(() => setColaboradores([]));

    locationsApi.getAll()
      .then(({ data }) => setUbicaciones(Array.isArray(data) ? data : []))
      .catch(() => setUbicaciones([]));
  }, []);

  let filteredAsistencias = [...asistencias];

  if (userFilter !== 'todos') {
    filteredAsistencias = filteredAsistencias.filter((a: any) => String(a.IdUsuario) === userFilter);
  }
  if (ubicacionFilter !== 'todos') {
    filteredAsistencias = filteredAsistencias.filter((a: any) => String(a.IdUbicacion) === ubicacionFilter);
  }
  if (statusFilter !== 'todos') {
    filteredAsistencias = filteredAsistencias.filter((a: any) =>
      (a.EstadoPuntualidad || '').toLowerCase() === statusFilter
    );
  }
  if (dateFrom) {
    filteredAsistencias = filteredAsistencias.filter((a: any) => {
      const f = a.FechaHoraIngreso ? new Date(a.FechaHoraIngreso).toISOString().split('T')[0] : '';
      return f >= dateFrom;
    });
  }
  if (dateTo) {
    filteredAsistencias = filteredAsistencias.filter((a: any) => {
      const f = a.FechaHoraIngreso ? new Date(a.FechaHoraIngreso).toISOString().split('T')[0] : '';
      return f <= dateTo;
    });
  }

  const handleExport = () => {
    toast.success('Exportación CSV iniciada');
  };

  const asistenciaColumns = [
    {
      key: 'usuario',
      header: 'Usuario',
      render: (item: any) => item.Usuario?.NombreCompleto || `Usuario #${item.IdUsuario}`,
    },
    {
      key: 'fecha', header: 'Fecha',
      render: (item: any) => item.FechaHoraIngreso ? new Date(item.FechaHoraIngreso).toLocaleDateString('es-ES') : '-',
    },
    {
      key: 'horaIngreso',
      header: 'Ingreso',
      render: (item: any) => item.FechaHoraIngreso
        ? new Date(item.FechaHoraIngreso).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
        : '-',
    },
    {
      key: 'horaSalida',
      header: 'Salida',
      render: (item: any) => item.FechaHoraSalida
        ? new Date(item.FechaHoraSalida).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
        : '-',
    },
    {
      key: 'ubicacion',
      header: 'Ubicación',
      render: (item: any) => item.Ubicacion?.Sede || '-',
    },
    {
      key: 'coordenadas',
      header: 'GPS',
      render: (item: any) => (
        <span className="text-xs text-muted-foreground">
          {item.LatIngreso ? Number(item.LatIngreso).toFixed(4) : '-'}, {item.LonIngreso ? Number(item.LonIngreso).toFixed(4) : '-'}
        </span>
      ),
    },
    {
      key: 'puntualidad',
      header: 'Puntualidad',
      render: (item: any) => {
        const estado = item.EstadoPuntualidad || 'Puntual';
        const variant = estado === 'Puntual' ? 'puntual' : 'tardanza';
        return <StatusBadge variant={variant}>{estado}</StatusBadge>;
      },
    },
    {
      key: 'modalidad',
      header: 'Modalidad',
      render: (item: any) => {
        const mod = (item.Modalidad || '').toLowerCase();
        return (
          <StatusBadge variant={mod === 'presencial' ? 'puntual' : 'pendiente'}>
            {item.Modalidad || '-'}
          </StatusBadge>
        );
      },
    },
  ];

  return (
    <AppLayout title="Asistencias" allowedRoles={['admin']}>
      <div className="space-y-6">
        {/* Filters */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filtros
              </CardTitle>
              <Button variant="outline" onClick={handleExport}>
                <Download className="mr-2 h-4 w-4" />
                Exportar CSV
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
              <Field>
                <FieldLabel>Fecha desde</FieldLabel>
                <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
              </Field>
              <Field>
                <FieldLabel>Fecha hasta</FieldLabel>
                <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
              </Field>
              <Field>
                <FieldLabel>Usuario</FieldLabel>
                <Select value={userFilter} onValueChange={setUserFilter}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos</SelectItem>
                    {colaboradores.map((u: any) => (
                      <SelectItem key={u.IdUsuario} value={String(u.IdUsuario)}>
                        {u.NombreCompleto}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel>Ubicación</FieldLabel>
                <Select value={ubicacionFilter} onValueChange={setUbicacionFilter}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todas</SelectItem>
                    {ubicaciones.map((u: any) => (
                      <SelectItem key={u.IdUbicacion} value={String(u.IdUbicacion)}>
                        {u.Sede}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel>Puntualidad</FieldLabel>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos</SelectItem>
                    <SelectItem value="puntual">Puntual</SelectItem>
                    <SelectItem value="tardanza">Tardanza</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </div>
          </CardContent>
        </Card>

        {/* Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5" />
              Registros de Asistencia
            </CardTitle>
            <CardDescription>
              {filteredAsistencias.length} registros encontrados
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable data={filteredAsistencias} columns={asistenciaColumns} pageSize={10} />
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
