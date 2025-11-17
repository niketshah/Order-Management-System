import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { OrderApprovalService } from './order-approval.service';
import { OrderApprovalController } from './order-approval.controller';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { SharedModule } from 'src/shared/shared.module';
import { OrderApprovalHelperService } from './helper/order-approval.helper.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderApproval } from 'src/entities/orderApproval.entity';
import { OrderApprovalItemDetail } from 'src/entities/orderApprovalItemDetail.entity';
import { OrderStockMaster } from 'src/entities/orderStockMaster.entity';
import { LedgerMasterAccess } from 'src/entities/ledger-master-access.entity';

@Module({
  imports: [TypeOrmModule.forFeature([OrderApproval, OrderApprovalItemDetail, OrderStockMaster, LedgerMasterAccess]), SharedModule],
  providers: [OrderApprovalService, OrderApprovalHelperService],
  controllers: [OrderApprovalController],
})
export class OrderApprovalModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'order-approval', method: RequestMethod.ALL }, { path: 'order-approval/*', method: RequestMethod.ALL });
  }
}
