import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { LedgerMasterAccessController } from './ledger-master-access.controller';
import { LedgerMasterAccessService } from './ledger-master-access.service';
import { LedgerMasterAccess } from 'src/entities/ledger-master-access.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SharedModule } from 'src/shared/shared.module';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';

@Module({
  imports: [TypeOrmModule.forFeature([LedgerMasterAccess]), SharedModule],
  controllers: [LedgerMasterAccessController],
  providers: [LedgerMasterAccessService],
})
export class LedgerMasterAccessModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'ledger-master-access/giveLedgerMasterAccess', method: RequestMethod.ALL });
  }
}
