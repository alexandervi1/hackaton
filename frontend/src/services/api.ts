import axios from 'axios';
import { supabase } from '@/lib/supabase';

// Instancia preconfigurada de Axios
// El proxy de Vite redirige /api -> http://localhost:3000/api
const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor: inyecta el Bearer Token de Supabase en cada petición
api.interceptors.request.use(async (config) => {
  const { data: { session } } = await supabase.auth.getSession();
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`;
  }
  return config;
});

// ─── Auth ─────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),

  register: (email: string, password: string, nombreCompleto: string) =>
    api.post('/auth/register', { email, password, nombreCompleto }),

  logout: () => api.post('/auth/logout'),
};

// ─── Attendance (Asistencia) ──────────────────────────────────
export const attendanceApi = {
  checkIn: (data: {
    IdUbicacion: number;
    LatIngreso: number;
    LonIngreso: number;
    Modalidad: string;
    FechaHoraIngreso: string;
  }) => api.post('/attendance/checkin', data),

  checkOut: (data: { LatSalida: number; LonSalida: number }) =>
    api.post('/attendance/checkout', data),

  getToday: () => api.get('/attendance/today'),

  getHistory: (page = 1, limit = 20) =>
    api.get('/attendance/history', { params: { page, limit } }),
};

// ─── Absences (Ausencias / Permisos) ─────────────────────────
export const absencesApi = {
  create: (data: {
    FechaAusencia: string;
    HoraInicio: string;
    HoraFin: string;
    TipoAusencia: string;
    Motivo: string;
  }) => api.post('/absences', data),

  getHistory: () => api.get('/absences/history'),

  getPending: () => api.get('/absences/pending'),

  approve: (id: number) => api.put(`/absences/${id}/approve`),

  reject: (id: number, motivoRechazo: string) =>
    api.put(`/absences/${id}/reject`, { motivoRechazo }),
};

// ─── Users ───────────────────────────────────────────────────
export const usersApi = {
  getAll: () => api.get('/users'),
  getById: (id: number) => api.get(`/users/${id}`),
};

// ─── Locations (Ubicaciones) ─────────────────────────────────
export const locationsApi = {
  getAll: () => api.get('/locations'),
  getById: (id: number) => api.get(`/locations/${id}`),
};

// ─── Schedules (Horarios) ────────────────────────────────────
export const schedulesApi = {
  getAll: () => api.get('/schedules'),
};

export default api;
