import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { OperationsService } from './operations.service';
import { OperationsController } from './operations.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Operation } from 'src/entities/operation.entity';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { SharedModule } from 'src/shared/shared.module';

@Module({
  imports: [TypeOrmModule.forFeature([Operation]), SharedModule],
  controllers: [OperationsController],
  providers: [OperationsService],
})
export class OperationsModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'operations', method: RequestMethod.ALL }, { path: 'operations/*', method: RequestMethod.ALL });
  }
}
