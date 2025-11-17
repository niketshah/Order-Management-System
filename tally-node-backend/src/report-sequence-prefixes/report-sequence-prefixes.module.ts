import { Module } from '@nestjs/common';
import { ReportSequencePrefixesService } from './report-sequence-prefixes.service';
import { ReportSequencePrefixesController } from './report-sequence-prefixes.controller';

import { ReportSequencePrefixes } from 'src/entities/ReportSequencePrefixes.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([ReportSequencePrefixes])],
  controllers: [ReportSequencePrefixesController],
  providers: [ReportSequencePrefixesService],
  exports: [ReportSequencePrefixesService],
})
export class ReportSequencePrefixesModule {}
