import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { ExpenseApprovalController } from './expense-approval.controller';
import { ExpenseApprovalService } from './expense-approval.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExpenseApproval } from 'src/entities/expenseApproval.entity';
import { ExpenseApprovalFileUpload } from 'src/entities/expenseApprovalFileUpload.entity';
import { Company } from 'src/entities/company.entity';
import { SharedModule } from 'src/shared/shared.module';
import { CreditModule } from 'src/credit/credit.module';
import { AccomationOcrModule } from 'src/accomation-ocr/accomation-ocr.module';
import { SrNoSequenceModule } from 'src/sr-no-sequence/sr-no-sequence.module';
import { ExpenseApprovalHelperService } from './helper/expense-approval.helper.service';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { S3Service } from 'src/common/service/s3.service';
import { ExpenseRule } from 'src/entities/expenseRule.entity';
import { ExpenseRuleApprover } from 'src/entities/expenseRuleApprover.entity';
import { ExpenseApprovalStatus } from 'src/entities/expenseApprovalStatus.entity';
import { ExpenseCategory } from 'src/entities/expenseCategory.entity';
import { ExpenseModule } from 'src/expense/expense.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ExpenseApproval, ExpenseApprovalFileUpload, Company, ExpenseRule, ExpenseRuleApprover, ExpenseApprovalStatus, ExpenseCategory]),
    SharedModule,
    CreditModule,
    AccomationOcrModule,
    SrNoSequenceModule,
    ExpenseModule,
  ],
  controllers: [ExpenseApprovalController],
  providers: [ExpenseApprovalService, ExpenseApprovalHelperService, S3Service],
  exports: [ExpenseApprovalService, ExpenseApprovalHelperService],
})
export class ExpenseApprovalModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'expense-approval', method: RequestMethod.ALL }, { path: 'expense-approval/*', method: RequestMethod.ALL });
  }
}
