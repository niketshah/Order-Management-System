import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { S3Service } from 'src/common/service/s3.service';
import { SharedModule } from 'src/shared/shared.module';
import { CreditModule } from 'src/credit/credit.module';
import { AccomationOcrModule } from 'src/accomation-ocr/accomation-ocr.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from 'src/entities/company.entity';
import { SaleController } from './sale.controller';
import { SaleService } from './sale.service';
import { SaleHelperService } from './helper/sale.helper.service';
import { Sale } from 'src/entities/sale.entity';
import { SaleFileUpload } from 'src/entities/saleFileUpload.entity';
import { SaleAddItemDetail } from 'src/entities/saleAddItemDetail.entity';
import { SaleDetail } from 'src/entities/saleDetail.entity';
import { SaleGstDetails } from 'src/entities/saleGstDetails.entity';
import { SaleItemLedgerMapping } from 'src/entities/saleItemLedgerMapping.entity';
import { SaleLedgerMapping } from 'src/entities/saleLedgerMapping.entity';
import { SaleTcsDetails } from 'src/entities/saleTcsDetails.entity';
import { SaleTdsDetails } from 'src/entities/saleTdsDetails.entity';
import { CompanyLedgerMapping } from 'src/entities/companyLedgerMapping.entity';
import { CompanyGstLedgerMapping } from 'src/entities/companyGstLedgerMapping.entity';
import { SrNoSequenceModule } from 'src/sr-no-sequence/sr-no-sequence.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Company,
      Sale,
      SaleDetail,
      SaleAddItemDetail,
      SaleTdsDetails,
      CompanyLedgerMapping,
      CompanyGstLedgerMapping,
      SaleTcsDetails,
      SaleGstDetails,
      SaleFileUpload,
      SaleLedgerMapping,
      SaleItemLedgerMapping,
    ]),
    SharedModule,
    CreditModule,
    AccomationOcrModule,
    SrNoSequenceModule,
  ],
  controllers: [SaleController],
  exports: [SaleService, SaleHelperService],
  providers: [SaleService, S3Service, SaleHelperService],
})
export class SaleModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'sale', method: RequestMethod.ALL }, { path: 'sale/*', method: RequestMethod.ALL });
  }
}
