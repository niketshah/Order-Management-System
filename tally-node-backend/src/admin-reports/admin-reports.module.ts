import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { AdminReportsController } from './admin-reports.controller';
import { AdminReportsService } from './admin-reports.service';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SharedModule } from 'src/shared/shared.module';
import { Organization } from 'src/entities/organization.entity';
import { BankTransaction } from 'src/entities/bank-transaction.entity';
import { Expense } from 'src/entities/expense.entity';
import { Sale } from 'src/entities/sale.entity';
import { Company } from 'src/entities/company.entity';
import { User } from 'src/entities/user.entity';
import { OrganizationPlanHistory } from 'src/entities/organizationPlanHistory.entity';
import { UserAssignedAgentCode } from 'src/entities/userAssignedAgentCode.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Organization, BankTransaction, Expense, Sale, Company, User, OrganizationPlanHistory, UserAssignedAgentCode]), SharedModule],
  controllers: [AdminReportsController],
  providers: [AdminReportsService],
})
export class AdminReportsModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'admin-reports', method: RequestMethod.ALL }, { path: 'admin-reports/*', method: RequestMethod.ALL });
  }
}
