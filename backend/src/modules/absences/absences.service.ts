import {
  Injectable,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { AbsencesRepository } from './absences.repository';
import { CreateAbsenceDto } from './dto/create-absence.dto';
import { ApproveAbsenceDto } from './dto/approve-absence.dto';

@Injectable()
export class AbsencesService {
  private readonly MAX_HOURS_PER_DAY = 6;

  constructor(private absencesRepository: AbsencesRepository) {}

  async create(dto: CreateAbsenceDto, userId: number) {
    const totalHoras = this.calculateHours(dto.HoraInicio, dto.HoraFin);

    if (totalHoras > this.MAX_HOURS_PER_DAY) {
      throw new BadRequestException(
        `Las horas solicitadas (${totalHoras}h) exceden el límite máximo de ${this.MAX_HOURS_PER_DAY}h por día`,
      );
    }

    const horasExistentes = await this.absencesRepository.getTotalHoursByDate(
      userId,
      new Date(dto.FechaAusencia),
    );

    if (horasExistentes + totalHoras > this.MAX_HOURS_PER_DAY) {
      throw new BadRequestException({
        message: 'Excede el límite diario de horas permitidas',
        horasAcumuladas: horasExistentes,
        horasSolicitadas: totalHoras,
        maximoPermitido: this.MAX_HOURS_PER_DAY,
        detalle: `Ya tienes ${horasExistentes}h aprobadas/pendientes. Solo puedes solicitar ${this.MAX_HOURS_PER_DAY - horasExistentes}h más para este día.`,
      });
    }

    return this.absencesRepository.create({
      ...dto,
      IdUsuario: userId,
      FechaSolicitud: new Date(),
      TotalHoras: totalHoras,
    });
  }

  async getHistory(userId: number) {
    return this.absencesRepository.findByUser(userId);
  }

  async getPendingApprovals(approverId: number) {
    return this.absencesRepository.getPendingForApprover(approverId);
  }

  async approve(id: number, approverId: number, dto: ApproveAbsenceDto) {
    const absence = await this.absencesRepository.findById(id);

    if (!absence) {
      throw new BadRequestException('Solicitud de ausencia no encontrada');
    }

    return this.absencesRepository.approve(id, approverId);
  }

  async reject(id: number, approverId: number, dto: ApproveAbsenceDto) {
    const absence = await this.absencesRepository.findById(id);

    if (!absence) {
      throw new BadRequestException('Solicitud de ausencia no encontrada');
    }

    if (!dto.motivoRechazo) {
      throw new BadRequestException('El motivo de rechazo es requerido');
    }

    return this.absencesRepository.reject(id, approverId, dto.motivoRechazo);
  }

  private calculateHours(horaInicio: string, horaFin: string): number {
    const [h1, m1] = horaInicio.split(':').map(Number);
    const [h2, m2] = horaFin.split(':').map(Number);
    const minutos = (h2 * 60 + m2) - (h1 * 60 + m1);
    return Math.round((minutos / 60) * 100) / 100;
  }
}
