import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { TallyXmlService } from './tally-xml.service';
import { TallyXmlController } from './tally-xml.controller';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { TypeOrmModule } from '@nestjs/typeorm';
import { S3Service } from 'src/common/service/s3.service';
import { TallyXml } from 'src/entities/tallyXml.entity';
import { SharedModule } from 'src/shared/shared.module';

@Module({
  imports: [TypeOrmModule.forFeature([TallyXml]), SharedModule],
  providers: [TallyXmlService, S3Service],
  controllers: [TallyXmlController],
})
export class TallyXmlModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'tally-xml', method: RequestMethod.ALL }, { path: 'tally-xml/*', method: RequestMethod.ALL });
  }
}
