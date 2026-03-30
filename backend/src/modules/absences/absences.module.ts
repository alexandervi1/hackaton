import { Module } from '@nestjs/common';
import { AbsencesController } from './absences.controller';
import { AbsencesService } from './absences.service';
import { AbsencesRepository } from './absences.repository';
import { PrismaService } from '../../common/database/prisma.service';

@Module({
  controllers: [AbsencesController],
  providers: [AbsencesService, AbsencesRepository, PrismaService],
  exports: [AbsencesService],
})
export class AbsencesModule {}
