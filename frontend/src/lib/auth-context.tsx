import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import type { User, UserRole } from './types';
import { supabase } from './supabase';
import type { Session } from '@supabase/supabase-js';

interface AuthContextType {
  currentUser: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mapeo de roles de Supabase/BD a roles internos del frontend
function mapRole(roleName?: string): UserRole {
  if (!roleName) return 'colaborador';
  const normalized = roleName.toLowerCase().trim();
  if (normalized === 'admin') return 'admin';
  if (normalized.includes('jefe')) return 'jefe';
  return 'colaborador';
}

// Construye el objeto User a partir de la sesión de Supabase + metadata
function buildUserFromSession(session: Session): User {
  const meta = session.user.user_metadata || {};
  return {
    id: session.user.id,
    nombre: meta.nombre_completo || session.user.email?.split('@')[0] || 'Usuario',
    email: session.user.email || '',
    role: mapRole(meta.rol),
    estado: true,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Escuchar cambios de sesión de Supabase (login, logout, token refresh)
  useEffect(() => {
    // Obtener sesión actual al cargar
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setCurrentUser(buildUserFromSession(session));
      }
      setLoading(false);
    });

    // Suscribirse a cambios
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session) {
          setCurrentUser(buildUserFromSession(session));
        } else {
          setCurrentUser(null);
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.session) {
      console.error('Login error:', error?.message);
      return false;
    }

    setCurrentUser(buildUserFromSession(data.session));
    return true;
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        login,
        logout,
        isAuthenticated: !!currentUser,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function getRedirectPath(role: UserRole): string {
  switch (role) {
    case 'admin':
      return '/admin/dashboard';
    case 'jefe':
      return '/jefe/dashboard';
    case 'colaborador':
      return '/colaborador/dashboard';
    default:
      return '/';
  }
}
