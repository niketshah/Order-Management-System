import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from 'src/entities/company.entity';
import { UserCompany } from 'src/entities/userCompany.entity';
import { BankTransaction } from 'src/entities/bank-transaction.entity';
import { User } from 'src/entities/user.entity';
import { SharedModule } from 'src/shared/shared.module';
import { OrganizationPlanBalance } from 'src/entities/organizationPlanBalance.entity';
import { OrganizationPlanHistory } from 'src/entities/organizationPlanHistory.entity';
import { UserType } from 'src/entities/user-type.entity';
import { Role } from 'src/entities/role.entity';
import { AuditLog } from 'src/entities/auditLog.entity';
import { Sale } from 'src/entities/sale.entity';
import { Expense } from 'src/entities/expense.entity';
import { Organization } from 'src/entities/organization.entity';
import { ReportSequencePrefixes } from 'src/entities/ReportSequencePrefixes.entity';
import { LookupMasterData } from 'src/entities/lookupMasterData.entity';
import { TallyCompany } from 'src/entities/tallyMappingCompany.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Company,
      UserCompany,
      Expense,
      Sale,
      BankTransaction,
      User,
      Organization,
      OrganizationPlanBalance,
      OrganizationPlanHistory,
      UserType,
      Role,
      AuditLog,
      ReportSequencePrefixes,
      LookupMasterData,
      TallyCompany,
    ]),
    SharedModule,
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'dashboard', method: RequestMethod.ALL }, { path: 'dashboard/*', method: RequestMethod.ALL });
  }
}
