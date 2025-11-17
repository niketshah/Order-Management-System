import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { FileController } from './file.controller';
import { FileService } from './file.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from 'src/entities/company.entity';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { Files } from 'src/entities/file.entity';
import { SharedModule } from 'src/shared/shared.module';
import { S3Service } from 'src/common/service/s3.service';

@Module({
  imports: [TypeOrmModule.forFeature([Files, Company]), SharedModule],
  controllers: [FileController],
  providers: [FileService, S3Service],
})
export class FileModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'file/upload', method: RequestMethod.POST });
  }
}
