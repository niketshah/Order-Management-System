import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { PlanController } from './plan.controller';
import { PlanService } from './plan.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrganizationPlanHistory } from 'src/entities/organizationPlanHistory.entity';
import { User } from 'src/entities/user.entity';
import { OrganizationPlanBalance } from 'src/entities/organizationPlanBalance.entity';
import { Plan } from 'src/entities/plan.entity';
import { PlanModule as PlanModuleEntity } from 'src/entities/planModule.entity';
import { RazorPayOrderHistory } from 'src/entities/razorpayOrderHistory.entity';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { SharedModule } from 'src/shared/shared.module';
import { ReportSequencePrefixesService } from 'src/report-sequence-prefixes/report-sequence-prefixes.service';
import { ReportSequencePrefixes } from 'src/entities/ReportSequencePrefixes.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([OrganizationPlanHistory, Plan, PlanModule, PlanModuleEntity, User, OrganizationPlanBalance, RazorPayOrderHistory, ReportSequencePrefixes]),
    SharedModule,
  ],
  controllers: [PlanController],
  providers: [PlanService, ReportSequencePrefixesService],
})
export class PlanModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(VerifyTokenMiddleware)
      .forRoutes(
        { path: 'plan/getPlanHistory', method: RequestMethod.GET },
        { path: 'plan/upgradePlan', method: RequestMethod.POST },
        { path: 'plan/verifyPlanOrder', method: RequestMethod.POST },
        { path: 'plan/getActivePlan', method: RequestMethod.GET },
        { path: 'plan', method: RequestMethod.ALL },
        { path: 'plan/*', method: RequestMethod.ALL },
      );
  }
}
