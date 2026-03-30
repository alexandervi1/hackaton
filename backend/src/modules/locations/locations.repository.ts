import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma.service';

@Injectable()
export class LocationsRepository {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.ubicacion.findMany({
      where: { Estado: true },
      orderBy: { Sede: 'asc' },
    });
  }

  findById(id: number) {
    return this.prisma.ubicacion.findUnique({
      where: { IdUbicacion: id },
    });
  }

  findBySede(sede: string) {
    return this.prisma.ubicacion.findMany({
      where: { Sede: sede, Estado: true },
    });
  }
}
