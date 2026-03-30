import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AttendanceService } from './attendance.service';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { CheckOutDto } from './dto/checkout.dto';
import { SupabaseAuthGuard } from '../../common/guards/supabase-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Attendance')
@Controller('attendance')
@UseGuards(SupabaseAuthGuard)
@ApiBearerAuth()
export class AttendanceController {
  constructor(private attendanceService: AttendanceService) {}

  @Post('checkin')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Registrar ingreso con geolocalización' })
  checkIn(
    @Body() dto: CreateAttendanceDto,
    @CurrentUser('id') userId: number,
  ) {
    return this.attendanceService.checkIn(dto, userId);
  }

  @Post('checkout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Registrar salida' })
  checkOut(
    @Body() dto: CheckOutDto,
    @CurrentUser('id') userId: number,
  ) {
    return this.attendanceService.checkOut(userId, dto.LatSalida, dto.LonSalida);
  }

  @Get('today')
  @ApiOperation({ summary: 'Obtener asistencia de hoy' })
  getToday(@CurrentUser('id') userId: number) {
    return this.attendanceService.getToday(userId);
  }

  @Get('history')
  @ApiOperation({ summary: 'Obtener historial de asistencia' })
  getHistory(
    @CurrentUser('id') userId: number,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
  ) {
    return this.attendanceService.getHistory(userId, Number(page), Number(limit));
  }
}
