import type { User, Ubicacion, Horario, Asistencia, Ausencia } from './types';

export const users: User[] = [
  {
    id: '1',
    nombre: 'Admin Sistema',
    email: 'admin@empresa.com',
    role: 'admin',
    estado: true,
  },
  {
    id: '2',
    nombre: 'Roberto Sánchez',
    email: 'roberto.sanchez@empresa.com',
    role: 'jefe',
    estado: true,
  },
  {
    id: '3',
    nombre: 'Ana Torres',
    email: 'ana.torres@empresa.com',
    role: 'colaborador',
    jefeDirectoId: '2',
    estado: true,
  },
  {
    id: '4',
    nombre: 'Carlos Mendoza',
    email: 'carlos.mendoza@empresa.com',
    role: 'colaborador',
    jefeDirectoId: '2',
    estado: true,
  },
  {
    id: '5',
    nombre: 'María López',
    email: 'maria.lopez@empresa.com',
    role: 'colaborador',
    jefeDirectoId: '2',
    estado: true,
  },
];

export const ubicaciones: Ubicacion[] = [
  {
    id: '1',
    codigo: 'ESPOCH-001',
    direccion: 'Panamericana Sur km 1 1/2, Riobamba, Ecuador',
    latitud: -1.6502,
    longitud: -78.6679,
    radioPermitido: 100,
    sede: 'Sede Principal ESPOCH',
    estado: true,
  },
  {
    id: '2',
    codigo: 'ESPOCH-002',
    direccion: 'Av. Milton Reyes, Riobamba, Ecuador',
    latitud: -1.6575,
    longitud: -78.6772,
    radioPermitido: 80,
    sede: 'Sede Administrativa',
    estado: true,
  },
];

export const horarios: Horario[] = [
  {
    id: '1',
    nombre: 'Horario Regular',
    horaInicio: '08:00',
    horaFin: '17:00',
    estado: true,
  },
  {
    id: '2',
    nombre: 'Horario Vespertino',
    horaInicio: '14:00',
    horaFin: '22:00',
    estado: true,
  },
];

const today = new Date();
const formatDate = (date: Date) => date.toISOString().split('T')[0];

export const asistencias: Asistencia[] = [
  {
    id: '1',
    usuarioId: '3',
    fecha: formatDate(today),
    horaIngreso: '08:05',
    horaSalida: null,
    ubicacionId: '1',
    coordenadas: { lat: -1.6502, lng: -78.6679 },
    puntualidad: 'puntual',
    modalidad: 'presencial',
  },
  {
    id: '2',
    usuarioId: '3',
    fecha: formatDate(new Date(today.getTime() - 86400000)),
    horaIngreso: '08:02',
    horaSalida: '17:15',
    ubicacionId: '1',
    coordenadas: { lat: -1.6502, lng: -78.6679 },
    puntualidad: 'puntual',
    modalidad: 'presencial',
  },
  {
    id: '3',
    usuarioId: '3',
    fecha: formatDate(new Date(today.getTime() - 86400000 * 2)),
    horaIngreso: '08:25',
    horaSalida: '17:00',
    ubicacionId: '1',
    coordenadas: { lat: -1.6502, lng: -78.6679 },
    puntualidad: 'tardanza',
    modalidad: 'presencial',
  },
  {
    id: '4',
    usuarioId: '4',
    fecha: formatDate(today),
    horaIngreso: '07:55',
    horaSalida: null,
    ubicacionId: '1',
    coordenadas: { lat: -1.6503, lng: -78.6680 },
    puntualidad: 'puntual',
    modalidad: 'presencial',
  },
  {
    id: '5',
    usuarioId: '5',
    fecha: formatDate(today),
    horaIngreso: '08:30',
    horaSalida: null,
    ubicacionId: '2',
    coordenadas: { lat: -1.6575, lng: -78.6772 },
    puntualidad: 'tardanza',
    modalidad: 'presencial',
  },
  {
    id: '6',
    usuarioId: '3',
    fecha: formatDate(new Date(today.getTime() - 86400000 * 3)),
    horaIngreso: '08:00',
    horaSalida: '17:00',
    ubicacionId: '1',
    coordenadas: { lat: -1.6502, lng: -78.6679 },
    puntualidad: 'puntual',
    modalidad: 'presencial',
  },
  {
    id: '7',
    usuarioId: '3',
    fecha: formatDate(new Date(today.getTime() - 86400000 * 4)),
    horaIngreso: '08:10',
    horaSalida: '17:05',
    ubicacionId: '1',
    coordenadas: { lat: -1.6502, lng: -78.6679 },
    puntualidad: 'puntual',
    modalidad: 'presencial',
  },
];

export const ausencias: Ausencia[] = [
  {
    id: '1',
    usuarioId: '3',
    fechaSolicitud: formatDate(new Date(today.getTime() - 86400000 * 5)),
    fechaAusencia: formatDate(new Date(today.getTime() - 86400000 * 3)),
    horaInicio: '10:00',
    horaFin: '12:00',
    tipo: 'permiso_personal',
    motivo: 'Cita médica personal',
    horas: 2,
    estado: 'aprobado',
    aprobadorId: '2',
  },
  {
    id: '2',
    usuarioId: '3',
    fechaSolicitud: formatDate(new Date(today.getTime() - 86400000 * 2)),
    fechaAusencia: formatDate(new Date(today.getTime() + 86400000 * 2)),
    horaInicio: '14:00',
    horaFin: '17:00',
    tipo: 'medico',
    motivo: 'Control médico programado',
    horas: 3,
    estado: 'pendiente',
  },
  {
    id: '3',
    usuarioId: '4',
    fechaSolicitud: formatDate(new Date(today.getTime() - 86400000)),
    fechaAusencia: formatDate(new Date(today.getTime() + 86400000)),
    horaInicio: '08:00',
    horaFin: '12:00',
    tipo: 'capacitacion',
    motivo: 'Curso de actualización profesional',
    horas: 4,
    estado: 'pendiente',
  },
  {
    id: '4',
    usuarioId: '5',
    fechaSolicitud: formatDate(new Date(today.getTime() - 86400000 * 7)),
    fechaAusencia: formatDate(new Date(today.getTime() - 86400000 * 5)),
    horaInicio: '09:00',
    horaFin: '11:00',
    tipo: 'otro',
    motivo: 'Trámite bancario urgente',
    horas: 2,
    estado: 'rechazado',
    aprobadorId: '2',
    motivoRechazo: 'No se considera urgente, reprogramar fuera de horario laboral',
  },
  {
    id: '5',
    usuarioId: '4',
    fechaSolicitud: formatDate(new Date(today.getTime() - 86400000 * 10)),
    fechaAusencia: formatDate(new Date(today.getTime() - 86400000 * 8)),
    horaInicio: '15:00',
    horaFin: '17:00',
    tipo: 'permiso_personal',
    motivo: 'Reunión escolar de hijo',
    horas: 2,
    estado: 'aprobado',
    aprobadorId: '2',
  },
];

export const getUsuarioById = (id: string) => users.find(u => u.id === id);
export const getUbicacionById = (id: string) => ubicaciones.find(u => u.id === id);
export const getAsistenciasByUsuario = (usuarioId: string) => asistencias.filter(a => a.usuarioId === usuarioId);
export const getAusenciasByUsuario = (usuarioId: string) => ausencias.filter(a => a.usuarioId === usuarioId);
export const getColaboradoresByJefe = (jefeId: string) => users.filter(u => u.jefeDirectoId === jefeId);
export const getAusenciasPendientes = () => ausencias.filter(a => a.estado === 'pendiente');
