import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { TallyMasterDataController } from './tally-master-data.controller';
import { TallyMasterDataService } from './tally-master-data.service';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TallyMasterData } from 'src/entities/tallyMasterData.entity';
import { SharedModule } from 'src/shared/shared.module';
import { S3Service } from 'src/common/service/s3.service';
import { StockMasterModule } from 'src/stock-master/stock-master.module';
import { CommonService } from 'src/common/service/common.service';
import { LedgerMasterModule } from 'src/ledger-master/ledger-master.module';

@Module({
  imports: [TypeOrmModule.forFeature([TallyMasterData]), SharedModule, StockMasterModule, LedgerMasterModule],
  controllers: [TallyMasterDataController],
  providers: [TallyMasterDataService, S3Service, CommonService],
})
export class TallyMasterDataModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'tally-master-data', method: RequestMethod.ALL }, { path: 'tally-master-data/*', method: RequestMethod.ALL });
  }
}
