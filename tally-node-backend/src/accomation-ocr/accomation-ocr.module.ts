import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { AccomationOcrController } from './accomation-ocr.controller';
import { AccomationOcrService } from './accomation-ocr.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccomationOcrJob } from 'src/entities/accomationOcrJob.entity';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { SharedModule } from 'src/shared/shared.module';
import { S3Service } from 'src/common/service/s3.service';
import { ExpenseHelperService } from 'src/expense/helper/expense.helper.service';
import { ExpenseFileUpload } from 'src/entities/expenseFileUpload.entity';
import { Expense } from 'src/entities/expense.entity';
import { User } from 'src/entities/user.entity';
import { ExpenseLedgerMapping } from 'src/entities/expenseLedgerMapping.entity';
import { ExpenseItemLedgerMapping } from 'src/entities/expenseItemLedgerMapping.entity';
import { SaleHelperService } from 'src/sale/helper/sale.helper.service';
import { Sale } from 'src/entities/sale.entity';
import { SaleFileUpload } from 'src/entities/saleFileUpload.entity';
import { SaleLedgerMapping } from 'src/entities/saleLedgerMapping.entity';
import { SaleItemLedgerMapping } from 'src/entities/saleItemLedgerMapping.entity';
import { Company } from 'src/entities/company.entity';
import { CompanyLedgerMapping } from 'src/entities/companyLedgerMapping.entity';
import { CompanyGstLedgerMapping } from 'src/entities/companyGstLedgerMapping.entity';
import { BankHelperService } from 'src/bank/helper/bank.helper.service';
import { BankFileUpload } from 'src/entities/bankFileUpload.entity';
import { BankTransaction } from 'src/entities/bank-transaction.entity';
import { NextFunction, Request, Response, text } from 'express';
import { ExpenseDetail } from 'src/entities/expenseDetail.entity';
import { SaleDetail } from 'src/entities/saleDetail.entity';
import { OrganizationInvoiceUploadHelperService } from 'src/organization-invoice-upload/helper/organization-invoice-upload-helper/organization-invoice-upload-helper.service';
import { OrganizationInvoiceUpload } from 'src/entities/organizationInvoiceUpload.entity';
import { AccomationOcrJobResponse } from 'src/entities/accomationOcrJobResponse.entity';
import { SrNoSequenceModule } from 'src/sr-no-sequence/sr-no-sequence.module';
import { SrNoSequenceService } from 'src/sr-no-sequence/sr-no-sequence.service';
import { SrNoSequence } from 'src/entities/srNoSequence.entity';
import { ExpenseApprovalHelperService } from 'src/expense-approval/helper/expense-approval.helper.service';
import { ExpenseApproval } from 'src/entities/expenseApproval.entity';
import { ExpenseApprovalFileUpload } from 'src/entities/expenseApprovalFileUpload.entity';
import { ExpenseCategory } from 'src/entities/expenseCategory.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AccomationOcrJob,
      ExpenseFileUpload,
      Expense,
      ExpenseLedgerMapping,
      ExpenseItemLedgerMapping,
      ExpenseDetail,
      CompanyLedgerMapping,
      CompanyGstLedgerMapping,
      User,
      OrganizationInvoiceUpload,
      AccomationOcrJobResponse,
      Company,
      Sale,
      SaleDetail,
      SaleFileUpload,
      SaleLedgerMapping,
      SaleItemLedgerMapping,
      BankFileUpload,
      BankTransaction,
      SrNoSequence,
      ExpenseApproval,
      ExpenseApprovalFileUpload,
      ExpenseCategory,
    ]),
    SharedModule,
    SrNoSequenceModule,
  ],
  controllers: [AccomationOcrController],
  providers: [
    AccomationOcrService,
    S3Service,
    ExpenseHelperService,
    SaleHelperService,
    BankHelperService,
    OrganizationInvoiceUploadHelperService,
    SrNoSequenceService,
    ExpenseApprovalHelperService,
  ],
  exports: [AccomationOcrService],
})
export class AccomationOcrModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({
      path: 'accomation-ocr/processManually',
      method: RequestMethod.POST,
    });
  }
}

export function snsTextParser() {
  const parseText = text({ type: 'text/plain' });

  return (req: Request, res: Response, next: NextFunction) => {
    // Apply only if Content-Type is text/plain
    if (req.headers['content-type']?.includes('text/plain')) {
      parseText(req, res, next);
    } else {
      next();
    }
  };
}
