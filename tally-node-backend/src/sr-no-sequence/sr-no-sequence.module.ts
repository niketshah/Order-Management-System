import { Module } from '@nestjs/common';
import { SrNoSequenceService } from './sr-no-sequence.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SrNoSequence } from 'src/entities/srNoSequence.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SrNoSequence])],
  providers: [SrNoSequenceService],
  exports: [SrNoSequenceService],
})
export class SrNoSequenceModule {}
