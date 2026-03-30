import { Module } from '@nestjs/common';
import { AttendanceController } from './attendance.controller';
import { AttendanceService } from './attendance.service';
import { AttendanceRepository } from './attendance.repository';
import { LocationsModule } from '../locations/locations.module';
import { PrismaService } from '../../common/database/prisma.service';

@Module({
  imports: [LocationsModule],
  controllers: [AttendanceController],
  providers: [AttendanceService, AttendanceRepository, PrismaService],
  exports: [AttendanceService],
})
export class AttendanceModule {}
