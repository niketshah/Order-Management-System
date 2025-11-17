import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { OrganizationInvoiceUploadService } from './organization-invoice-upload.service';
import { OrganizationInvoiceUploadController } from './organization-invoice-upload.controller';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SharedModule } from 'src/shared/shared.module';
import { OrganizationInvoiceUploadHelperService } from './helper/organization-invoice-upload-helper/organization-invoice-upload-helper.service';
import { OrganizationPlanBalance } from 'src/entities/organizationPlanBalance.entity';
import { Organization } from 'src/entities/organization.entity';
import { S3Service } from 'src/common/service/s3.service';
import { AccomationOcrModule } from 'src/accomation-ocr/accomation-ocr.module';
import { CreditModule } from 'src/credit/credit.module';
import { OrganizationInvoiceUpload } from 'src/entities/organizationInvoiceUpload.entity';
import { SaleModule } from 'src/sale/sale.module';
import { ExpenseModule } from 'src/expense/expense.module';
import { Company } from 'src/entities/company.entity';
import { AccomationOcrJobResponse } from 'src/entities/accomationOcrJobResponse.entity';
import { AccomationOcrJob } from 'src/entities/accomationOcrJob.entity';
import { Expense } from 'src/entities/expense.entity';
import { ExpenseFileUpload } from 'src/entities/expenseFileUpload.entity';
import { Sale } from 'src/entities/sale.entity';
import { SaleFileUpload } from 'src/entities/saleFileUpload.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      OrganizationPlanBalance,
      Organization,
      OrganizationInvoiceUpload,
      Expense,
      ExpenseFileUpload,
      Sale,
      SaleFileUpload,
      Company,
      AccomationOcrJobResponse,
      AccomationOcrJob,
    ]),
    SharedModule,
    AccomationOcrModule,
    CreditModule,
    SaleModule,
    ExpenseModule,
  ],
  controllers: [OrganizationInvoiceUploadController],
  providers: [OrganizationInvoiceUploadService, OrganizationInvoiceUploadHelperService, S3Service],
})
export class OrganizationInvoiceUploadModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(VerifyTokenMiddleware)
      .forRoutes({ path: 'organization-invoice-upload', method: RequestMethod.ALL }, { path: 'organization-invoice-upload/*', method: RequestMethod.ALL });
  }
}
