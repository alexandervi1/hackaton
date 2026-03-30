import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { SupabaseConfig } from '../../config/supabase.config';
import { PrismaService } from '../database/prisma.service';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private supabase: SupabaseConfig,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Token no proporcionado');
    }

    const token = authHeader.substring(7);
    const { user, error } = await this.supabase.verifyToken(token);

    if (error || !user) {
      throw new UnauthorizedException('Token inválido o expirado');
    }

    // Buscar usuario en BD local
    const dbUser = await this.prisma.usuario.findUnique({
      where: { CorreoInstitucional: user.email },
      include: { Rol: true },
    });

    if (!dbUser) {
      throw new UnauthorizedException('Usuario no encontrado en el sistema');
    }

    // Adjuntar usuario al request
    request.user = {
      id: dbUser.IdUsuario,
      supabaseId: user.id,
      email: user.email,
      nombreCompleto: dbUser.NombreCompleto,
      rol: dbUser.Rol.NombreRol,
      idJefeDirecto: dbUser.IdJefeDirecto,
    };

    return true;
  }
}
