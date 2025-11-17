import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { CreditService } from './credit.service';
import { CreditController } from './credit.controller';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from 'src/entities/company.entity';
import { OrganizationPlanBalance } from 'src/entities/organizationPlanBalance.entity';
import { OrganizationCreditTransaction } from 'src/entities/organizationCreditTransaction.entity';
import { CompanyCreditTransaction } from 'src/entities/companyCreditTransaction.entity';
import { SharedModule } from 'src/shared/shared.module';

@Module({
  imports: [TypeOrmModule.forFeature([Company, OrganizationPlanBalance, CompanyCreditTransaction, OrganizationCreditTransaction]), SharedModule],
  providers: [CreditService],
  controllers: [CreditController],
  exports: [CreditService],
})
export class CreditModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(VerifyTokenMiddleware)
      .forRoutes({ path: 'credit/balance/:companyId', method: RequestMethod.GET }, { path: 'credit', method: RequestMethod.ALL }, { path: 'credit/*', method: RequestMethod.ALL });
  }
}
