export type UserRole = 'admin' | 'colaborador' | 'jefe';

export interface User {
  id: string;
  nombre: string;
  email: string;
  role: UserRole;
  avatar?: string;
  jefeDirectoId?: string;
  estado: boolean;
}

export interface Ubicacion {
  id: string;
  codigo: string;
  direccion: string;
  latitud: number;
  longitud: number;
  radioPermitido: number;
  sede: string;
  estado: boolean;
}

export interface Horario {
  id: string;
  nombre: string;
  horaInicio: string;
  horaFin: string;
  estado: boolean;
}

export interface Asistencia {
  id: string;
  usuarioId: string;
  fecha: string;
  horaIngreso: string | null;
  horaSalida: string | null;
  ubicacionId: string;
  coordenadas: { lat: number; lng: number };
  puntualidad: 'puntual' | 'tardanza';
  modalidad: 'presencial' | 'remoto';
}

export interface Ausencia {
  id: string;
  usuarioId: string;
  fechaSolicitud: string;
  fechaAusencia: string;
  horaInicio: string;
  horaFin: string;
  tipo: 'permiso_personal' | 'medico' | 'capacitacion' | 'otro';
  motivo: string;
  horas: number;
  estado: 'pendiente' | 'aprobado' | 'rechazado';
  aprobadorId?: string;
  motivoRechazo?: string;
}
