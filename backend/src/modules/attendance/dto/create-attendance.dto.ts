import { IsNumber, IsString, IsNotEmpty, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAttendanceDto {
  @ApiProperty({ example: 1 })
  @IsNumber()
  IdUbicacion: number;

  @ApiProperty({ example: -12.046374 })
  @IsNumber()
  LatIngreso: number;

  @ApiProperty({ example: -77.042793 })
  @IsNumber()
  LonIngreso: number;

  @ApiProperty({ example: 'Presencial', enum: ['Presencial', 'Remoto'] })
  @IsString()
  @IsIn(['Presencial', 'Remoto'])
  Modalidad: string;

  @ApiProperty({ example: '09:00' })
  @IsString()
  @IsNotEmpty()
  FechaHoraIngreso: any;
}
