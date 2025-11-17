import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { BankController } from './bank.controller';
import { BankService } from './bank.service';
import { SharedModule } from 'src/shared/shared.module';
import { S3Service } from 'src/common/service/s3.service';
import { RuleMaster } from 'src/entities/ruleMaster.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/entities/user.entity';
import { Company } from 'src/entities/company.entity';
import { BankTransaction } from 'src/entities/bank-transaction.entity';
import { BankFileUpload } from 'src/entities/bankFileUpload.entity';
import { Bank } from 'src/entities/bank.entity';
import { LookupMasterData } from 'src/entities/lookupMasterData.entity';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { CreditService } from 'src/credit/credit.service';
import { CompanyCreditTransaction } from 'src/entities/companyCreditTransaction.entity';
import { OrganizationPlanBalance } from 'src/entities/organizationPlanBalance.entity';
import { OrganizationCreditTransaction } from 'src/entities/organizationCreditTransaction.entity';
import { AccomationOcrJob } from 'src/entities/accomationOcrJob.entity';
import { Organization } from 'src/entities/organization.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Company,
      Bank,
      RuleMaster,
      BankTransaction,
      BankFileUpload,
      LookupMasterData,
      CompanyCreditTransaction,
      OrganizationPlanBalance,
      OrganizationCreditTransaction,
      AccomationOcrJob,
      Organization,
    ]),
    SharedModule,
  ],
  controllers: [BankController],
  providers: [BankService, S3Service, CreditService],
})
export class BankModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'bank', method: RequestMethod.ALL }, { path: 'bank/*', method: RequestMethod.ALL });
  }
}
