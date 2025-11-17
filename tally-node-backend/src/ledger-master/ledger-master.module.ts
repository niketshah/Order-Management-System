import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { LedgerMasterService } from './ledger-master.service';
import { LedgerMasterController } from './ledger-master.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LedgerMaster } from 'src/entities/ledger-master.entity';
import { SharedModule } from 'src/shared/shared.module';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';

@Module({
  imports: [TypeOrmModule.forFeature([LedgerMaster]), SharedModule],
  controllers: [LedgerMasterController],
  providers: [LedgerMasterService],
  exports: [LedgerMasterService],
})
export class LedgerMasterModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'ledger-master', method: RequestMethod.ALL }, { path: 'ledger-master/*', method: RequestMethod.ALL });
  }
}
