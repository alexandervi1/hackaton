import { Module } from '@nestjs/common';
import { LocationsController } from './locations.controller';
import { LocationsService } from './locations.service';
import { LocationsRepository } from './locations.repository';
import { PrismaService } from '../../common/database/prisma.service';

@Module({
  controllers: [LocationsController],
  providers: [LocationsService, LocationsRepository, PrismaService],
  exports: [LocationsService],
})
export class LocationsModule {}
