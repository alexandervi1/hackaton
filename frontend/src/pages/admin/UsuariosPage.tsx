
import { useState, useEffect } from 'react';
import { AppLayout } from '@/components/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { SlideOver } from '@/components/slide-over';
import { ConfirmModal } from '@/components/confirm-modal';
import { StatusBadge } from '@/components/status-badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { FieldGroup, Field, FieldLabel } from '@/components/ui/field';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { usersApi } from '@/services/api';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

const roleLabels: Record<string, string> = {
  admin: 'Administrador',
  'jefe directo': 'Jefe Directo',
  colaborador: 'Colaborador',
};

export default function UsuariosPage() {
  const [slideOverOpen, setSlideOverOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('todos');
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [allUsers, setAllUsers] = useState<any[]>([]);

  // Form state
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [rol, setRol] = useState('');
  const [jefeDirecto, setJefeDirecto] = useState('');
  const [estado, setEstado] = useState(true);

  useEffect(() => {
    usersApi.getAll()
      .then(({ data }) => setAllUsers(Array.isArray(data) ? data : []))
      .catch(() => setAllUsers([]));
  }, []);

  const jefes = allUsers.filter((u: any) => {
    const rolName = (u.Rol?.NombreRol || '').toLowerCase();
    return rolName === 'jefe directo' || rolName === 'admin';
  });

  let filteredUsers = allUsers;
  if (searchQuery) {
    filteredUsers = filteredUsers.filter(
      (u: any) =>
        (u.NombreCompleto || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (u.CorreoInstitucional || '').toLowerCase().includes(searchQuery.toLowerCase())
    );
  }
  if (roleFilter !== 'todos') {
    filteredUsers = filteredUsers.filter((u: any) =>
      (u.Rol?.NombreRol || '').toLowerCase() === roleFilter
    );
  }

  const handleNewUser = () => {
    setEditingUser(null);
    setNombre('');
    setEmail('');
    setRol('');
    setJefeDirecto('');
    setEstado(true);
    setSlideOverOpen(true);
  };

  const handleEditUser = (userId: string) => {
    const user = allUsers.find((u: any) => String(u.IdUsuario) === userId);
    if (user) {
      setEditingUser(userId);
      setNombre(user.NombreCompleto || '');
      setEmail(user.CorreoInstitucional || '');
      setRol((user.Rol?.NombreRol || '').toLowerCase());
      setJefeDirecto(user.IdJefeDirecto ? String(user.IdJefeDirecto) : '');
      setEstado(user.Estado);
      setSlideOverOpen(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(editingUser ? 'Usuario actualizado correctamente' : 'Usuario creado correctamente');
    setSlideOverOpen(false);
  };

  const handleDelete = () => {
    toast.success('Usuario eliminado correctamente');
    setDeleteModalOpen(false);
  };

  return (
    <AppLayout title="Gestión de Usuarios" allowedRoles={['admin']}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar usuarios..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Filtrar por rol" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos los roles</SelectItem>
                <SelectItem value="admin">Administrador</SelectItem>
                <SelectItem value="jefe directo">Jefe Directo</SelectItem>
                <SelectItem value="colaborador">Colaborador</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleNewUser}>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Usuario
          </Button>
        </div>

        {/* Table */}
        <Card>
          <CardHeader>
            <CardTitle>Usuarios</CardTitle>
            <CardDescription>{filteredUsers.length} usuarios encontrados</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Usuario</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Rol</TableHead>
                    <TableHead>Jefe Directo</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user: any) => {
                    const rolName = (user.Rol?.NombreRol || '').toLowerCase();
                    const jefeUser = user.JefeDirecto;
                    return (
                    <TableRow key={user.IdUsuario}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="text-xs">
                              {(user.NombreCompleto || '')
                                .split(' ')
                                .map((n: string) => n[0])
                                .join('')
                                .slice(0, 2)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium">{user.NombreCompleto}</span>
                        </div>
                      </TableCell>
                      <TableCell>{user.CorreoInstitucional}</TableCell>
                      <TableCell>
                        <StatusBadge
                          variant={
                            rolName === 'admin' ? 'puntual'
                              : rolName.includes('jefe') ? 'aprobado'
                              : 'pendiente'
                          }
                        >
                          {roleLabels[rolName] || user.Rol?.NombreRol || '-'}
                        </StatusBadge>
                      </TableCell>
                      <TableCell>
                        {jefeUser ? jefeUser.NombreCompleto : '-'}
                      </TableCell>
                      <TableCell>
                        <Switch checked={user.Estado} disabled />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleEditUser(String(user.IdUsuario))}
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
                    );
                  })}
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
        title={editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}
        description="Complete los datos del usuario"
      >
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel>Nombre completo</FieldLabel>
              <Input
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Nombre completo"
                required
              />
            </Field>
            <Field>
              <FieldLabel>Correo institucional</FieldLabel>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="correo@empresa.com"
                required
              />
            </Field>
            <Field>
              <FieldLabel>Rol</FieldLabel>
              <Select value={rol} onValueChange={setRol} required>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccione un rol" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Administrador</SelectItem>
                  <SelectItem value="jefe">Jefe Directo</SelectItem>
                  <SelectItem value="colaborador">Colaborador</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            {rol === 'colaborador' && (
              <Field>
                <FieldLabel>Jefe Directo</FieldLabel>
                <Select value={jefeDirecto} onValueChange={setJefeDirecto}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccione jefe directo" />
                  </SelectTrigger>
                  <SelectContent>
                    {jefes.map((jefe) => (
                      <SelectItem key={jefe.id} value={jefe.id}>
                        {jefe.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            )}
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
              <Button type="submit">{editingUser ? 'Guardar cambios' : 'Crear usuario'}</Button>
            </div>
          </FieldGroup>
        </form>
      </SlideOver>

      {/* Delete Modal */}
      <ConfirmModal
        open={deleteModalOpen}
        onOpenChange={setDeleteModalOpen}
        title="Eliminar Usuario"
        description="¿Está seguro que desea eliminar este usuario? Esta acción no se puede deshacer."
        confirmText="Eliminar"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </AppLayout>
  );
}
