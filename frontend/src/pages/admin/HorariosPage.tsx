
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
import { schedulesApi } from '@/services/api';
import { Plus, Pencil, Trash2, Clock } from 'lucide-react';
import { toast } from 'sonner';

export default function HorariosPage() {
  const [slideOverOpen, setSlideOverOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [editingHorario, setEditingHorario] = useState<string | null>(null);
  const [horarios, setHorarios] = useState<any[]>([]);

  // Form state
  const [nombre, setNombre] = useState('');
  const [horaInicio, setHoraInicio] = useState('');
  const [horaFin, setHoraFin] = useState('');
  const [estado, setEstado] = useState(true);

  useEffect(() => {
    schedulesApi.getAll()
      .then(({ data }) => setHorarios(Array.isArray(data) ? data : []))
      .catch(() => setHorarios([]));
  }, []);

  const handleNew = () => {
    setEditingHorario(null);
    setNombre('');
    setHoraInicio('');
    setHoraFin('');
    setEstado(true);
    setSlideOverOpen(true);
  };

  const handleEdit = (horarioId: string) => {
    const horario = horarios.find((h: any) => String(h.IdHorario) === horarioId);
    if (horario) {
      setEditingHorario(horarioId);
      setNombre(horario.NombreHorario || '');
      setHoraInicio(horario.HoraInicio ? new Date(horario.HoraInicio).toLocaleTimeString('es-ES', {hour:'2-digit', minute:'2-digit'}) : '');
      setHoraFin(horario.HoraFin ? new Date(horario.HoraFin).toLocaleTimeString('es-ES', {hour:'2-digit', minute:'2-digit'}) : '');
      setEstado(horario.Estado);
      setSlideOverOpen(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(
      editingHorario ? 'Horario actualizado correctamente' : 'Horario creado correctamente'
    );
    setSlideOverOpen(false);
  };

  const handleDelete = () => {
    toast.success('Horario eliminado correctamente');
    setDeleteModalOpen(false);
  };

  return (
    <AppLayout title="Horarios" allowedRoles={['admin']}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-end">
          <Button onClick={handleNew}>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Horario
          </Button>
        </div>

        {/* Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Horarios
            </CardTitle>
            <CardDescription>{horarios.length} horarios registrados</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Hora Inicio</TableHead>
                    <TableHead>Hora Fin</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {horarios.map((horario: any) => (
                    <TableRow key={horario.IdHorario}>
                      <TableCell className="font-medium">{horario.NombreHorario}</TableCell>
                      <TableCell>{horario.HoraInicio ? new Date(horario.HoraInicio).toLocaleTimeString('es-ES', {hour:'2-digit', minute:'2-digit'}) : '-'}</TableCell>
                      <TableCell>{horario.HoraFin ? new Date(horario.HoraFin).toLocaleTimeString('es-ES', {hour:'2-digit', minute:'2-digit'}) : '-'}</TableCell>
                      <TableCell>
                        <Switch checked={horario.Estado} disabled />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleEdit(String(horario.IdHorario))}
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
        title={editingHorario ? 'Editar Horario' : 'Nuevo Horario'}
        description="Complete los datos del horario"
      >
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel>Nombre del horario</FieldLabel>
              <Input
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Horario Regular"
                required
              />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field>
                <FieldLabel>Hora inicio</FieldLabel>
                <Input
                  type="time"
                  value={horaInicio}
                  onChange={(e) => setHoraInicio(e.target.value)}
                  required
                />
              </Field>
              <Field>
                <FieldLabel>Hora fin</FieldLabel>
                <Input
                  type="time"
                  value={horaFin}
                  onChange={(e) => setHoraFin(e.target.value)}
                  required
                />
              </Field>
            </div>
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
              <Button type="submit">{editingHorario ? 'Guardar cambios' : 'Crear horario'}</Button>
            </div>
          </FieldGroup>
        </form>
      </SlideOver>

      {/* Delete Modal */}
      <ConfirmModal
        open={deleteModalOpen}
        onOpenChange={setDeleteModalOpen}
        title="Eliminar Horario"
        description="¿Está seguro que desea eliminar este horario? Esta acción no se puede deshacer."
        confirmText="Eliminar"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </AppLayout>
  );
}
