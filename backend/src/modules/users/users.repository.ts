import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma.service';

@Injectable()
export class UsersRepository {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.usuario.findMany({
      include: { Rol: true },
      where: { Estado: true },
    });
  }

  findById(id: number) {
    return this.prisma.usuario.findUnique({
      where: { IdUsuario: id },
      include: { Rol: true },
    });
  }

  findByEmail(email: string) {
    return this.prisma.usuario.findUnique({
      where: { CorreoInstitucional: email },
      include: { Rol: true },
    });
  }

  findBySupervisor(supervisorId: number) {
    return this.prisma.usuario.findMany({
      where: { IdJefeDirecto: supervisorId, Estado: true },
      include: { Rol: true },
    });
  }

  create(data: any) {
    return this.prisma.usuario.create({ data });
  }

  update(id: number, data: any) {
    return this.prisma.usuario.update({
      where: { IdUsuario: id },
      data,
      include: { Rol: true },
    });
  }

  getProfile(id: number) {
    return this.prisma.usuario.findUnique({
      where: { IdUsuario: id },
      include: {
        Rol: true,
        JefeDirecto: { select: { NombreCompleto: true } },
      },
    });
  }
}
