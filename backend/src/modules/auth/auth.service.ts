import { Injectable } from '@nestjs/common';
import { SupabaseConfig } from '../../config/supabase.config';

@Injectable()
export class AuthService {
  constructor(private supabase: SupabaseConfig) {}

  async register(email: string, password: string, nombreCompleto: string) {
    const { data, error } = await this.supabase.getClient().auth.signUp({
      email,
      password,
      options: {
        data: { nombre_completo: nombreCompleto },
      },
    });

    if (error) throw error;
    return data;
  }

  async login(email: string, password: string) {
    const { data, error } = await this.supabase.getClient().auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
    return data;
  }

  async logout(token: string) {
    const { error } = await this.supabase.getClient().auth.signOut();
    if (error) throw error;
    return { success: true };
  }
}
