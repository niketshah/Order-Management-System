import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { StockMasterService } from './stock-master.service';
import { StockMasterController } from './stock-master.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StockMaster } from 'src/entities/stock-master.entity';
import { SharedModule } from 'src/shared/shared.module';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';

@Module({
  imports: [TypeOrmModule.forFeature([StockMaster]), SharedModule],
  controllers: [StockMasterController],
  providers: [StockMasterService],
  exports: [StockMasterService],
})
export class StockMasterModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'stock-master', method: RequestMethod.ALL }, { path: 'stock-master/*', method: RequestMethod.ALL });
  }
}
