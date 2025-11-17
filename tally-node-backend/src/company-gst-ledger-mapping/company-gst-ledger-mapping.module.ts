import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { CompanyGstLedgerMappingService } from './company-gst-ledger-mapping.service';
import { CompanyGstLedgerMappingController } from './company-gst-ledger-mapping.controller';
import { SharedModule } from 'src/shared/shared.module';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanyGstLedgerMapping } from 'src/entities/companyGstLedgerMapping.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CompanyGstLedgerMapping]), SharedModule],
  providers: [CompanyGstLedgerMappingService],
  controllers: [CompanyGstLedgerMappingController],
})
export class CompanyGstLedgerMappingModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(VerifyTokenMiddleware)
      .forRoutes({ path: 'company-gst-ledger-mapping', method: RequestMethod.ALL }, { path: 'company-gst-ledger-mapping/*', method: RequestMethod.ALL });
  }
}
