import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './lib/auth-context'

// Auth
import LoginPage from './pages/auth/LoginPage'

// Dashboards
import ColaboradorDashboard from './pages/dashboard/ColaboradorDashboard'
import JefeDashboard from './pages/dashboard/JefeDashboard'
import AdminDashboard from './pages/dashboard/AdminDashboard'

// Colaborador
import AsistenciaPage from './pages/attendance/AsistenciaPage'
import MisAusenciasPage from './pages/absences/MisAusenciasPage'

// Jefe + Admin
import RevisionAusenciasPage from './pages/absences/RevisionAusenciasPage'

// Admin
import UsuariosPage from './pages/admin/UsuariosPage'
import UbicacionesPage from './pages/admin/UbicacionesPage'
import HorariosPage from './pages/admin/HorariosPage'
import AsistenciasAdminPage from './pages/admin/AsistenciasAdminPage'

// Errors
import ForbiddenPage from './pages/ForbiddenPage'

function RedirectByRole() {
  const { currentUser } = useAuth()
  if (!currentUser) return <Navigate to="/" replace />
  if (currentUser.role === 'admin') return <Navigate to="/admin/dashboard" replace />
  if (currentUser.role === 'jefe') return <Navigate to="/jefe/dashboard" replace />
  return <Navigate to="/colaborador/dashboard" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/dashboard" element={<RedirectByRole />} />

      {/* Colaborador */}
      <Route path="/colaborador/dashboard" element={<ColaboradorDashboard />} />
      <Route path="/colaborador/asistencia" element={<AsistenciaPage />} />
      <Route path="/colaborador/ausencias" element={<MisAusenciasPage />} />

      {/* Jefe */}
      <Route path="/jefe/dashboard" element={<JefeDashboard />} />
      <Route path="/jefe/ausencias" element={<RevisionAusenciasPage />} />

      {/* Admin */}
      <Route path="/admin/dashboard" element={<AdminDashboard />} />
      <Route path="/admin/asistencia" element={<AsistenciaPage />} />
      <Route path="/admin/revision-ausencias" element={<RevisionAusenciasPage />} />
      <Route path="/admin/usuarios" element={<UsuariosPage />} />
      <Route path="/admin/ubicaciones" element={<UbicacionesPage />} />
      <Route path="/admin/horarios" element={<HorariosPage />} />
      <Route path="/admin/asistencias" element={<AsistenciasAdminPage />} />

      <Route path="/403" element={<ForbiddenPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
