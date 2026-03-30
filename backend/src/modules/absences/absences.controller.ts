import {
  Controller,
  Post,
  Get,
  Put,
  Body,
  Param,
  UseGuards,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AbsencesService } from './absences.service';
import { CreateAbsenceDto } from './dto/create-absence.dto';
import { ApproveAbsenceDto } from './dto/approve-absence.dto';
import { SupabaseAuthGuard } from '../../common/guards/supabase-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Absences')
@Controller('absences')
@UseGuards(SupabaseAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AbsencesController {
  constructor(private absencesService: AbsencesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Roles('Colaborador', 'Admin')
  @ApiOperation({ summary: 'Solicitar permiso/ausencia' })
  create(@Body() dto: CreateAbsenceDto, @CurrentUser('id') userId: number) {
    return this.absencesService.create(dto, userId);
  }

  @Get('history')
  @ApiOperation({ summary: 'Ver historial de mis permisos' })
  getHistory(@CurrentUser('id') userId: number) {
    return this.absencesService.getHistory(userId);
  }

  @Get('pending')
  @Roles('Jefe Directo', 'Admin')
  @ApiOperation({ summary: 'Ver solicitudes pendientes por aprobar' })
  getPending(@CurrentUser('id') userId: number) {
    return this.absencesService.getPendingApprovals(userId);
  }

  @Put(':id/approve')
  @HttpCode(HttpStatus.OK)
  @Roles('Jefe Directo', 'Admin')
  @ApiOperation({ summary: 'Aprobar solicitud de ausencia' })
  approve(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('id') approverId: number,
  ) {
    return this.absencesService.approve(id, approverId, {});
  }

  @Put(':id/reject')
  @HttpCode(HttpStatus.OK)
  @Roles('Jefe Directo', 'Admin')
  @ApiOperation({ summary: 'Rechazar solicitud de ausencia' })
  reject(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('id') approverId: number,
    @Body() dto: ApproveAbsenceDto,
  ) {
    return this.absencesService.reject(id, approverId, dto);
  }
}
