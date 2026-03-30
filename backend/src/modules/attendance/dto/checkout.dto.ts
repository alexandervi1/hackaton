import { IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CheckOutDto {
  @ApiProperty({ example: -12.046374 })
  @IsNumber()
  LatSalida: number;

  @ApiProperty({ example: -77.042793 })
  @IsNumber()
  LonSalida: number;
}
