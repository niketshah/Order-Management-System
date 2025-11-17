import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { TallyConnectorService } from './tally-connector.service';
import { TallyConnectorController } from './tally-connector.controller';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { SharedModule } from 'src/shared/shared.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TallyMasterData } from 'src/entities/tallyMasterData.entity';
import { CommonService } from 'src/common/service/common.service';
import { S3Service } from 'src/common/service/s3.service';
import { TallyCompany } from 'src/entities/tallyMappingCompany.entity';
import { TallyConnectorHelperService } from './helper/tally-connector.helper.service';

@Module({
  imports: [TypeOrmModule.forFeature([TallyMasterData, TallyCompany]), SharedModule],
  providers: [TallyConnectorService, CommonService, S3Service, TallyConnectorHelperService],
  controllers: [TallyConnectorController],
})
export class TallyConnectorModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes(
      {
        path: 'tally-connector',
        method: RequestMethod.ALL,
      },
      { path: 'tally-connector/*', method: RequestMethod.ALL },
    );
  }
}
