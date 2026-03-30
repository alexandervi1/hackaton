import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma.service';

@Injectable()
export class RolesRepository {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.rol.findMany();
  }

  findById(id: number) {
    return this.prisma.rol.findUnique({ where: { IdRol: id } });
  }

  findByName(name: string) {
    return this.prisma.rol.findUnique({ where: { NombreRol: name } });
  }
}
