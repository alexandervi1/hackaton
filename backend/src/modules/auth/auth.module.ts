import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { SupabaseConfig } from '../../config/supabase.config';
import { PrismaService } from '../../common/database/prisma.service';
import { SupabaseAuthGuard } from '../../common/guards/supabase-auth.guard';

@Module({
  controllers: [AuthController],
  providers: [AuthService, SupabaseConfig, PrismaService, SupabaseAuthGuard],
  exports: [AuthService],
})
export class AuthModule {}
