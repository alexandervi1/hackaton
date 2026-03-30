import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SupabaseConfig } from './supabase.config';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [SupabaseConfig],
  exports: [SupabaseConfig],
})
export class SupabaseModule {}
