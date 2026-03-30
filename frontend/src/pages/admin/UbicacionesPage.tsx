
import { useState, useEffect } from 'react';
import { AppLayout } from '@/components/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { SlideOver } from '@/components/slide-over';
import { ConfirmModal } from '@/components/confirm-modal';
import { FieldGroup, Field, FieldLabel } from '@/components/ui/field';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { locationsApi } from '@/services/api';
import { Plus, Pencil, Trash2, MapPin } from 'lucide-react';
import { toast } from 'sonner';

export default function UbicacionesPage() {
  const [slideOverOpen, setSlideOverOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [editingUbicacion, setEditingUbicacion] = useState<string | null>(null);
  const [ubicaciones, setUbicaciones] = useState<any[]>([]);

  // Form state
  const [codigo, setCodigo] = useState('');
  const [direccion, setDireccion] = useState('');
  const [latitud, setLatitud] = useState('');
  const [longitud, setLongitud] = useState('');
  const [radioPermitido, setRadioPermitido] = useState('');
  const [sede, setSede] = useState('');
  const [estado, setEstado] = useState(true);

  useEffect(() => {
    locationsApi.getAll()
      .then(({ data }) => setUbicaciones(Array.isArray(data) ? data : []))
      .catch(() => setUbicaciones([]));
  }, []);

  const handleNew = () => {
    setEditingUbicacion(null);
    setCodigo('');
    setDireccion('');
    setLatitud('');
    setLongitud('');
    setRadioPermitido('');
    setSede('');
    setEstado(true);
    setSlideOverOpen(true);
  };

  const handleEdit = (ubicacionId: string) => {
    const ubicacion = ubicaciones.find((u: any) => String(u.IdUbicacion) === ubicacionId);
    if (ubicacion) {
      setEditingUbicacion(ubicacionId);
      setCodigo(ubicacion.CodigoUbicacion || '');
      setDireccion(ubicacion.Direccion || '');
      setLatitud(String(ubicacion.Latitud));
      setLongitud(String(ubicacion.Longitud));
      setRadioPermitido(String(ubicacion.RadioPermitido));
      setSede(ubicacion.Sede || '');
      setEstado(ubicacion.Estado);
      setSlideOverOpen(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(
      editingUbicacion ? 'Ubicación actualizada correctamente' : 'Ubicación creada correctamente'
    );
    setSlideOverOpen(false);
  };

  const handleDelete = () => {
    toast.success('Ubicación eliminada correctamente');
    setDeleteModalOpen(false);
  };

  return (
    <AppLayout title="Ubicaciones" allowedRoles={['admin']}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-end">
          <Button onClick={handleNew}>
            <Plus className="mr-2 h-4 w-4" />
            Nueva Ubicación
          </Button>
        </div>

        {/* Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Ubicaciones
            </CardTitle>
            <CardDescription>{ubicaciones.length} ubicaciones registradas</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Código</TableHead>
                    <TableHead>Dirección</TableHead>
                    <TableHead>Coordenadas</TableHead>
                    <TableHead>Radio (m)</TableHead>
                    <TableHead>Sede</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ubicaciones.map((ubicacion: any) => (
                    <TableRow key={ubicacion.IdUbicacion}>
                      <TableCell className="font-medium">{ubicacion.CodigoUbicacion}</TableCell>
                      <TableCell className="max-w-xs truncate">{ubicacion.Direccion}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {Number(ubicacion.Latitud).toFixed(4)}, {Number(ubicacion.Longitud).toFixed(4)}
                      </TableCell>
                      <TableCell>{ubicacion.RadioPermitido}m</TableCell>
                      <TableCell>{ubicacion.Sede}</TableCell>
                      <TableCell>
                        <Switch checked={ubicacion.Estado} disabled />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleEdit(String(ubicacion.IdUbicacion))}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            onClick={() => setDeleteModalOpen(true)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Slide Over Form */}
      <SlideOver
        open={slideOverOpen}
        onOpenChange={setSlideOverOpen}
        title={editingUbicacion ? 'Editar Ubicación' : 'Nueva Ubicación'}
        description="Complete los datos de la ubicación"
      >
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel>Código</FieldLabel>
              <Input
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                placeholder="SEDE-001"
                required
              />
            </Field>
            <Field>
              <FieldLabel>Dirección</FieldLabel>
              <Input
                value={direccion}
                onChange={(e) => setDireccion(e.target.value)}
                placeholder="Dirección completa"
                required
              />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field>
                <FieldLabel>Latitud</FieldLabel>
                <Input
                  type="number"
                  step="any"
                  value={latitud}
                  onChange={(e) => setLatitud(e.target.value)}
                  placeholder="-1.6502"
                  required
                />
              </Field>
              <Field>
                <FieldLabel>Longitud</FieldLabel>
                <Input
                  type="number"
                  step="any"
                  value={longitud}
                  onChange={(e) => setLongitud(e.target.value)}
                  placeholder="-78.6679"
                  required
                />
              </Field>
            </div>
            <Field>
              <FieldLabel>Radio permitido (metros)</FieldLabel>
              <Input
                type="number"
                value={radioPermitido}
                onChange={(e) => setRadioPermitido(e.target.value)}
                placeholder="100"
                required
              />
            </Field>
            <Field>
              <FieldLabel>Sede</FieldLabel>
              <Input
                value={sede}
                onChange={(e) => setSede(e.target.value)}
                placeholder="Nombre de la sede"
                required
              />
            </Field>
            <Field>
              <div className="flex items-center justify-between">
                <FieldLabel>Estado activo</FieldLabel>
                <Switch checked={estado} onCheckedChange={setEstado} />
              </div>
            </Field>
            <div className="flex gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setSlideOverOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit">
                {editingUbicacion ? 'Guardar cambios' : 'Crear ubicación'}
              </Button>
            </div>
          </FieldGroup>
        </form>
      </SlideOver>

      {/* Delete Modal */}
      <ConfirmModal
        open={deleteModalOpen}
        onOpenChange={setDeleteModalOpen}
        title="Eliminar Ubicación"
        description="¿Está seguro que desea eliminar esta ubicación? Esta acción no se puede deshacer."
        confirmText="Eliminar"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </AppLayout>
  );
}
