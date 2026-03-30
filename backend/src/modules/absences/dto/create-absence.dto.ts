import {
  IsString,
  IsDateString,
  IsNumber,
  IsIn,
  IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAbsenceDto {
  @ApiProperty({ example: '2024-11-25' })
  @IsDateString()
  FechaAusencia: string;

  @ApiProperty({ example: '09:00' })
  @IsString()
  HoraInicio: string;

  @ApiProperty({ example: '12:00' })
  @IsString()
  HoraFin: string;

  @ApiProperty({ example: 'Permiso', enum: ['Permiso', 'Vacaciones', 'Enfermedad', 'Otro'] })
  @IsString()
  @IsIn(['Permiso', 'Vacaciones', 'Enfermedad', 'Otro'])
  TipoAusencia: string;

  @ApiProperty({ example: 'Cita médica' })
  @IsString()
  Motivo: string;
}
