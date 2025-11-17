import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { SapMasterDataController } from './sap-master-data.controller';
import { SapMasterDataService } from './sap-master-data.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SapMasterData } from 'src/entities/sapMasterData.entity';
import { SharedModule } from 'src/shared/shared.module';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';

@Module({
  imports: [TypeOrmModule.forFeature([SapMasterData]), SharedModule],
  controllers: [SapMasterDataController],
  providers: [SapMasterDataService],
})
export class SapMasterDataModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'sap-master-data', method: RequestMethod.ALL }, { path: 'sap-master-data/*', method: RequestMethod.ALL });
  }
}
