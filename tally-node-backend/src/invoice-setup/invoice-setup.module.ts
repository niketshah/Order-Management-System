import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { InvoiceSetupService } from './invoice-setup.service';
import { InvoiceSetupController } from './invoice-setup.controller';
import { SharedModule } from 'src/shared/shared.module';
import { InvoiceSetup } from 'src/entities/invoice-setup.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';

@Module({
  imports: [TypeOrmModule.forFeature([InvoiceSetup]), SharedModule],
  controllers: [InvoiceSetupController],
  providers: [InvoiceSetupService],
  exports: [InvoiceSetupService],
})
export class InvoiceSetupModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'invoice-setup', method: RequestMethod.ALL }, { path: 'invoice-setup/*', method: RequestMethod.ALL });
  }
}
