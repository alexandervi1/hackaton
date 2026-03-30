import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class AbsencesRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: Prisma.AusenciaUncheckedCreateInput) {
    return this.prisma.ausencia.create({ data });
  }

  async findById(id: number) {
    return this.prisma.ausencia.findUnique({
      where: { IdAusencia: id },
      include: {
        Usuario: { select: { NombreCompleto: true, CorreoInstitucional: true } },
        Aprobador: { select: { NombreCompleto: true } },
      },
    });
  }

  async findByUser(userId: number) {
    return this.prisma.ausencia.findMany({
      where: { IdUsuario: userId },
      include: {
        Aprobador: { select: { NombreCompleto: true } },
      },
      orderBy: { FechaSolicitud: 'desc' },
    });
  }

  async getPendingForApprover(approverId: number) {
    return this.prisma.ausencia.findMany({
      where: {
        Usuario: { IdJefeDirecto: approverId },
        EstadoAprobacion: 'Pendiente',
      },
      include: {
        Usuario: { select: { NombreCompleto: true, CorreoInstitucional: true } },
      },
      orderBy: { FechaSolicitud: 'asc' },
    });
  }

  async getTotalHoursByDate(userId: number, date: Date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const absences = await this.prisma.ausencia.findMany({
      where: {
        IdUsuario: userId,
        FechaAusencia: {
          gte: startOfDay,
          lte: endOfDay,
        },
        EstadoAprobacion: { in: ['Pendiente', 'Aprobado'] },
      },
      select: { TotalHoras: true },
    });

    return absences.reduce((sum, a) => sum + a.TotalHoras, 0);
  }

  async approve(id: number, approverId: number) {
    return this.prisma.ausencia.update({
      where: { IdAusencia: id },
      data: {
        EstadoAprobacion: 'Aprobado',
        IdAprobador: approverId,
      },
    });
  }

  async reject(id: number, approverId: number, motivoRechazo: string) {
    return this.prisma.ausencia.update({
      where: { IdAusencia: id },
      data: {
        EstadoAprobacion: 'Rechazado',
        IdAprobador: approverId,
        MotivoRechazo: motivoRechazo,
      },
    });
  }

  async findByIdForUser(id: number, userId: number) {
    return this.prisma.ausencia.findFirst({
      where: { IdAusencia: id, IdUsuario: userId },
    });
  }
}
