import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { OrderStockMasterController } from './order-stock-master.controller';
import { OrderStockMasterService } from './order-stock-master.service';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { SharedModule } from 'src/shared/shared.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderStockMaster } from 'src/entities/orderStockMaster.entity';
import { S3Service } from 'src/common/service/s3.service';

@Module({
  imports: [TypeOrmModule.forFeature([OrderStockMaster]), SharedModule],
  controllers: [OrderStockMasterController],
  providers: [OrderStockMasterService, S3Service],
})
export class OrderStockMasterModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'order-stock-master', method: RequestMethod.ALL }, { path: 'order-stock-master/*', method: RequestMethod.ALL });
  }
}
