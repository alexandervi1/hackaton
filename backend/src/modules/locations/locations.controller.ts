import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { LocationsService } from './locations.service';
import { SupabaseAuthGuard } from '../../common/guards/supabase-auth.guard';

@ApiTags('Locations')
@Controller('locations')
@UseGuards(SupabaseAuthGuard)
@ApiBearerAuth()
export class LocationsController {
  constructor(private locationsService: LocationsService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todas las ubicaciones activas' })
  findAll() {
    return this.locationsService.findAll();
  }

  @Get('sede')
  @ApiOperation({ summary: 'Obtener ubicaciones por sede' })
  findBySede(@Query('name') sede: string) {
    return this.locationsService.findBySede(sede);
  }
}
