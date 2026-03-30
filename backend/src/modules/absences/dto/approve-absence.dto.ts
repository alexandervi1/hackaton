import { IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ApproveAbsenceDto {
  @ApiPropertyOptional({ example: 'No cumple con los requisitos del equipo' })
  @IsOptional()
  @IsString()
  motivoRechazo?: string;
}
