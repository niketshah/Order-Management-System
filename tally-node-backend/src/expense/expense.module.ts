import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { ExpenseController } from './expense.controller';
import { ExpenseService } from './expense.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Expense } from 'src/entities/expense.entity';
import { ExpenseTdsDetails } from 'src/entities/expenseTdsDetails.entity';
import { ExpenseGstDetails } from 'src/entities/expenseGstDetails.entity';
import { ExpenseDetail } from 'src/entities/expenseDetail.entity';
import { ExpenseAddItemDetail } from 'src/entities/expenseAddItemDetail.entity';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { SharedModule } from 'src/shared/shared.module';
import { CreditModule } from 'src/credit/credit.module';
import { AccomationOcrModule } from 'src/accomation-ocr/accomation-ocr.module';
import { ExpenseHelperService } from './helper/expense.helper.service';
import { ExpenseFileUpload } from 'src/entities/expenseFileUpload.entity';
import { Company } from 'src/entities/company.entity';
import { S3Service } from 'src/common/service/s3.service';
import { ExpenseTcsDetails } from 'src/entities/expenseTcsDetails.entity';
import { ExpenseLedgerMapping } from 'src/entities/expenseLedgerMapping.entity';
import { ExpenseItemLedgerMapping } from 'src/entities/expenseItemLedgerMapping.entity';
import { CompanyLedgerMapping } from 'src/entities/companyLedgerMapping.entity';
import { CompanyGstLedgerMapping } from 'src/entities/companyGstLedgerMapping.entity';
import { SrNoSequenceModule } from 'src/sr-no-sequence/sr-no-sequence.module';
import { AccomationOcrJob } from 'src/entities/accomationOcrJob.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Expense,
      ExpenseDetail,
      ExpenseAddItemDetail,
      ExpenseTdsDetails,
      ExpenseTcsDetails,
      CompanyLedgerMapping,
      CompanyGstLedgerMapping,
      ExpenseGstDetails,
      ExpenseFileUpload,
      ExpenseLedgerMapping,
      ExpenseItemLedgerMapping,
      Company,
      AccomationOcrJob,
    ]),
    SharedModule,
    CreditModule,
    AccomationOcrModule,
    SrNoSequenceModule,
  ],
  providers: [ExpenseService, ExpenseHelperService, S3Service],
  exports: [ExpenseService, ExpenseHelperService],
  controllers: [ExpenseController],
})
export class ExpenseModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'expense', method: RequestMethod.ALL }, { path: 'expense/*', method: RequestMethod.ALL });
  }
}
