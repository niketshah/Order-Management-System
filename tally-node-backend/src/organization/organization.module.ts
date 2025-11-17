import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { OrganizationService } from './organization.service';
import { OrganizationController } from './organization.controller';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { SharedModule } from 'src/shared/shared.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Organization } from 'src/entities/organization.entity';
import { Plan } from 'src/entities/plan.entity';
import { OrganizationPlanHistory } from 'src/entities/organizationPlanHistory.entity';
import { OrganizationPlanBalance } from 'src/entities/organizationPlanBalance.entity';
import { ReportSequencePrefixesService } from 'src/report-sequence-prefixes/report-sequence-prefixes.service';
import { ReportSequencePrefixes } from 'src/entities/ReportSequencePrefixes.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Organization, Plan, OrganizationPlanHistory, OrganizationPlanBalance, ReportSequencePrefixes]), SharedModule],
  controllers: [OrganizationController],
  providers: [OrganizationService, ReportSequencePrefixesService],
})
export class OrganizationModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'organization', method: RequestMethod.ALL }, { path: 'organization/*', method: RequestMethod.ALL });
  }
}
