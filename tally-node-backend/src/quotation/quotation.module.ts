import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { QuotationService } from './quotation.service';
import { SharedModule } from 'src/shared/shared.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Quotation } from 'src/entities/quotation.entity';
import { QuotationItemDetail } from 'src/entities/quotationItemDetail.entity';
import { QuotationAddItemDetail } from 'src/entities/quotationAddItemDetail.entity';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { QuotationHelperService } from './helper/quotation.helper.service';
import { QuotationController } from './quotation.controller';
import { QuotationNoSequence } from 'src/entities/quotationNoSequence.entity';
import { QuotationSetupModule } from 'src/quotation-setup/quotation-setup.module';
import { InvoiceModule } from 'src/invoice/invoice.module';
import { CommonService } from 'src/common/service/common.service';
import { TallyMasterData } from 'src/entities/tallyMasterData.entity';
import { S3Service } from 'src/common/service/s3.service';
import { State } from 'src/entities/state.entity';
import { CompanyConfigService } from 'src/company-config/company-config.service';
import { CompanyConfig } from 'src/entities/companyConfig.entity';
import { Files } from 'src/entities/file.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Quotation, QuotationItemDetail, QuotationAddItemDetail, QuotationNoSequence, TallyMasterData, State, CompanyConfig, Files]),
    SharedModule,
    QuotationSetupModule,
    InvoiceModule,
  ],
  controllers: [QuotationController],
  providers: [QuotationService, QuotationHelperService, CommonService, S3Service, CompanyConfigService],
  exports: [QuotationService],
})
export class QuotationModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'quotation', method: RequestMethod.ALL }, { path: 'quotation/*', method: RequestMethod.ALL });
  }
}
