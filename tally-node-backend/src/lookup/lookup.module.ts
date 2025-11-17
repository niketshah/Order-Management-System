import { Module } from '@nestjs/common';
import { LookupController } from './lookup.controller';
import { LookupService } from './lookup.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserType } from 'src/entities/user-type.entity';
import { Industry } from 'src/entities/industry.entity';
import { Plan } from 'src/entities/plan.entity';
import { Module as ModuleEntity } from 'src/entities/module.entity';

@Module({
  imports: [TypeOrmModule.forFeature([UserType, Industry, Plan, ModuleEntity])],
  controllers: [LookupController],
  providers: [LookupService],
})
export class LookupModule {}
