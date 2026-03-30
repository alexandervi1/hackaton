import {
  Injectable,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { AttendanceRepository } from './attendance.repository';
import { LocationsService } from '../locations/locations.service';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { HaversineUtil } from '../../common/utils/haversine.util';

@Injectable()
export class AttendanceService {
  constructor(
    private attendanceRepository: AttendanceRepository,
    private locationsService: LocationsService,
  ) {}

  async checkIn(dto: CreateAttendanceDto, userId: number) {
    const existing = await this.attendanceRepository.findByUserAndDate(
      userId,
      new Date(),
    );

    if (existing) {
      throw new ConflictException('Ya registraste tu asistencia hoy');
    }

    const location = await this.locationsService.findById(dto.IdUbicacion);

    if (!location) {
      throw new BadRequestException('Ubicación no válida');
    }

    const distance = HaversineUtil.calculate(
      dto.LatIngreso,
      dto.LonIngreso,
      location.Latitud,
      location.Longitud,
    );

    if (distance > location.RadioPermitido) {
      throw new BadRequestException({
        message: 'Ubicación fuera del radio permitido',
        distancia: Math.round(distance),
        radioMaximo: location.RadioPermitido,
        unidad: 'metros',
      });
    }

    return this.attendanceRepository.create({
      ...dto,
      IdUsuario: userId,
      FechaHoraIngreso: new Date(),
      EstadoPuntualidad: this.calculatePunctuality(dto.FechaHoraIngreso),
    });
  }

  async checkOut(userId: number, lat: number, lon: number) {
    const today = await this.attendanceRepository.findByUserAndDate(
      userId,
      new Date(),
    );

    if (!today) {
      throw new BadRequestException('No tienes asistencia registrada hoy');
    }

    if (today.FechaHoraSalida) {
      throw new ConflictException('Ya registraste tu salida hoy');
    }

    return this.attendanceRepository.updateSalida(
      today.IdAsistencia,
      new Date(),
      lat,
      lon,
    );
  }

  async getHistory(userId: number, page = 1, limit = 20) {
    return this.attendanceRepository.findByUser(userId, page, limit);
  }

  async getToday(userId: number) {
    return this.attendanceRepository.findByUserAndDate(userId, new Date());
  }

  private calculatePunctuality(horaEsperada: Date): string {
    const ahora = new Date();
    const esperado = new Date(ahora.toDateString() + ' ' + horaEsperada.toTimeString());
    const diffMinutes = (ahora.getTime() - esperado.getTime()) / 1000 / 60;

    if (diffMinutes <= 5) return 'Puntual';
    if (diffMinutes <= 30) return 'Retraso leve';
    return 'Retraso';
  }
}
