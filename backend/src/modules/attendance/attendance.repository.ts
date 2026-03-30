import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class AttendanceRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: Prisma.AsistenciaUncheckedCreateInput) {
    return this.prisma.asistencia.create({ data });
  }

  async findByUserAndDate(userId: number, date: Date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return this.prisma.asistencia.findFirst({
      where: {
        IdUsuario: userId,
        FechaHoraIngreso: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
    });
  }

  async findById(id: number) {
    return this.prisma.asistencia.findUnique({
      where: { IdAsistencia: id },
      include: { Usuario: true, Ubicacion: true },
    });
  }

  async findByUser(userId: number, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.asistencia.findMany({
        where: { IdUsuario: userId },
        include: { Ubicacion: true },
        orderBy: { FechaHoraIngreso: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.asistencia.count({ where: { IdUsuario: userId } }),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async updateSalida(id: number, fechaHoraSalida: Date, latSalida: number, lonSalida: number) {
    return this.prisma.asistencia.update({
      where: { IdAsistencia: id },
      data: {
        FechaHoraSalida: fechaHoraSalida,
        LatSalida: latSalida,
        LonSalida: lonSalida,
      },
    });
  }
}
