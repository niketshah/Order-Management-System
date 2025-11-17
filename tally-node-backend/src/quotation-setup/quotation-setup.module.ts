import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { QuotationSetupController } from './quotation-setup.controller';
import { QuotationSetupService } from './quotation-setup.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QuotationSetup } from 'src/entities/quotation-setup.entity';
import { SharedModule } from 'src/shared/shared.module';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';

@Module({
  imports: [TypeOrmModule.forFeature([QuotationSetup]), SharedModule],
  controllers: [QuotationSetupController],
  providers: [QuotationSetupService],
  exports: [QuotationSetupService],
})
export class QuotationSetupModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'quotation-setup', method: RequestMethod.ALL }, { path: 'quotation-setup/*', method: RequestMethod.ALL });
  }
}
