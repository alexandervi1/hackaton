import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Cargar variables de entorno desde el .env del backend
dotenv.config({ path: path.join(__dirname, '../../.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Error: Faltan variables de entorno en el .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

const users = [
  { email: 'admin@empresa.com', password: 'password123', name: 'Administrador Sistema' },
  { email: 'jefe@empresa.com', password: 'password123', name: 'Juan Pérez (Jefe)' },
  { email: 'colaborador@empresa.com', password: 'password123', name: 'María García' },
];

async function registerUsers() {
  console.log('🚀 Iniciando registro de usuarios en Supabase Auth...');

  for (const user of users) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: user.email,
      password: user.password,
      email_confirm: true,
      user_metadata: { full_name: user.name }
    });

    if (error) {
      if (error.message.includes('already exists')) {
        console.log(`ℹ️ El usuario ${user.email} ya está registrado.`);
      } else {
        console.error(`❌ Error registrando a ${user.email}:`, error.message);
      }
    } else {
      console.log(`✅ Usuario registrado con éxito: ${user.email}`);
    }
  }

  console.log('🏁 Proceso de registro finalizado.');
}

registerUsers();
