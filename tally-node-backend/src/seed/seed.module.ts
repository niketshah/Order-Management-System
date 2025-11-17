import { Module } from '@nestjs/common';
import { SeedController } from './seed.controller';
import { SeedService } from './seed.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LookupMasterData } from 'src/entities/lookupMasterData.entity';

@Module({
  imports: [TypeOrmModule.forFeature([LookupMasterData])],
  controllers: [SeedController],
  providers: [SeedService],
})
export class SeedModule {}
